from flask import request, jsonify, current_app
from werkzeug.utils import secure_filename
import os
import logging

from models import db, Document, ExtractedData
from services.document_service import DocumentService
from services.extraction_service import ExtractionService
from utils.validators import validate_file

logger = logging.getLogger(__name__)

def register_routes(app):
    """Register all API routes."""
    
    @app.route('/api/documents', methods=['GET'])
    def list_documents():
        """List all documents with pagination."""
        try:
            page = request.args.get('page', 1, type=int)
            per_page = min(request.args.get('per_page', 20, type=int), 100)
            status = request.args.get('status')
            
            query = Document.query
            
            if status:
                query = query.filter(Document.status == status)
            
            documents = query.order_by(Document.created_at.desc()).paginate(
                page=page, per_page=per_page, error_out=False
            )
            
            return jsonify({
                'documents': [doc.to_dict() for doc in documents.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': documents.total,
                    'pages': documents.pages
                }
            })
            
        except Exception as e:
            logger.error(f"Error listing documents: {str(e)}")
            return jsonify({'error': 'Failed to list documents'}), 500
    
    
    @app.route('/api/documents', methods=['POST'])
    def upload_document():
        """Upload a new document."""
        try:
            if 'file' not in request.files:
                return jsonify({'error': 'No file provided'}), 400
            
            file = request.files['file']
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
            
            # Validate file
            validation_error = validate_file(file)
            if validation_error:
                return jsonify({'error': validation_error}), 400
            
            # Get optional parameters
            auto_process = request.form.get('auto_process', 'true').lower() == 'true'
            document_type = request.form.get('document_type')
            
            # Create document
            document_service = DocumentService()
            document = document_service.create_document(
                file=file,
                document_type=document_type,
                auto_process=auto_process
            )
            
            logger.info(f"Document uploaded: {document.id}")
            
            response_data = document.to_dict()
            if auto_process:
                response_data['message'] = 'Document uploaded and processing started'
            else:
                response_data['message'] = 'Document uploaded successfully'
            
            return jsonify(response_data), 201
            
        except Exception as e:
            logger.error(f"Upload error: {str(e)}")
            return jsonify({'error': f'Upload failed: {str(e)}'}), 500
    
    
    @app.route('/api/documents/<document_id>', methods=['GET'])
    def get_document(document_id):
        """Get a specific document with extracted data."""
        try:
            document = Document.query.get_or_404(document_id)
            
            # Get document data
            doc_data = document.to_dict()
            
            # Get extracted data
            extracted_fields = {}
            for data in document.extracted_data:
                extracted_fields[data.field_name] = data.to_dict()
            
            doc_data['extracted_fields'] = extracted_fields
            
            return jsonify(doc_data)
            
        except Exception as e:
            logger.error(f"Error getting document {document_id}: {str(e)}")
            return jsonify({'error': 'Document not found'}), 404
    
    
    @app.route('/api/documents/<document_id>/process', methods=['POST'])
    def process_document(document_id):
        """Start processing a document."""
        try:
            document = Document.query.get_or_404(document_id)
            
            if document.status == 'processing':
                return jsonify({'message': 'Document is already being processed'}), 200
            
            # Update status
            document.status = 'processing'
            db.session.commit()
            
            # Start extraction
            extraction_service = ExtractionService()
            extraction_service.process_document(document)
            
            return jsonify({
                'message': 'Processing started',
                'status': document.status
            })
            
        except Exception as e:
            logger.error(f"Processing error for document {document_id}: {str(e)}")
            return jsonify({'error': 'Processing failed'}), 500
    
    
    @app.route('/api/documents/<document_id>/extracted-data', methods=['PUT'])
    def update_extracted_data(document_id):
        """Update extracted data fields."""
        try:
            document = Document.query.get_or_404(document_id)
            data = request.get_json()
            
            if not data:
                return jsonify({'error': 'No data provided'}), 400
            
            # Update or create extracted data fields
            for field_name, field_value in data.items():
                extracted_data = ExtractedData.query.filter_by(
                    document_id=document_id,
                    field_name=field_name
                ).first()
                
                if extracted_data:
                    extracted_data.field_value = field_value
                    extracted_data.confidence = 1.0  # User-edited data has high confidence
                    extracted_data.is_validated = True
                else:
                    extracted_data = ExtractedData(
                        document_id=document_id,
                        field_name=field_name,
                        field_value=field_value,
                        confidence=1.0,
                        is_validated=True
                    )
                    db.session.add(extracted_data)
            
            db.session.commit()
            
            logger.info(f"Updated extracted data for document {document_id}")
            
            return jsonify({'message': 'Data updated successfully'})
            
        except Exception as e:
            logger.error(f"Update error for document {document_id}: {str(e)}")
            return jsonify({'error': 'Update failed'}), 500
    
    
    @app.route('/api/documents/<document_id>', methods=['DELETE'])
    def delete_document(document_id):
        """Delete a document and its associated data."""
        try:
            document = Document.query.get_or_404(document_id)
            
            # Delete file from filesystem
            if os.path.exists(document.file_path):
                os.remove(document.file_path)
            
            # Delete from database (cascades to extracted_data)
            db.session.delete(document)
            db.session.commit()
            
            logger.info(f"Deleted document {document_id}")
            
            return jsonify({'message': 'Document deleted successfully'})
            
        except Exception as e:
            logger.error(f"Delete error for document {document_id}: {str(e)}")
            return jsonify({'error': 'Delete failed'}), 500
    
    
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Resource not found'}), 404
    
    
    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return jsonify({'error': 'Internal server error'}), 500