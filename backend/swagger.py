from flask_restx import Api, Resource, fields, Namespace, reqparse
from werkzeug.datastructures import FileStorage
from flask import request
import logging

from models import db, Document, ExtractedData
from services.document_service import DocumentService
from services.extraction_service import ExtractionService
from utils.validators import validate_file

logger = logging.getLogger(__name__)

def create_api_documentation(app):
    """Create and configure Swagger API documentation."""
    
    # Initialize API with Swagger
    api = Api(
        app,
        version='1.0',
        title='Document Intelligence Platform API',
        description='AI-powered document processing and data extraction API',
        doc='/api/docs',
        prefix='/api',
        ordered=True,
        catch_all_404s=True
    )
    
    # Create namespaces
    documents_ns = Namespace('documents', description='Document operations')
    health_ns = Namespace('health', description='Health check operations')
    
    # Add namespaces to API
    api.add_namespace(documents_ns, path='/documents')
    api.add_namespace(health_ns, path='/health')
    
    # Define models for Swagger documentation
    
    # Pagination model
    pagination_model = api.model('Pagination', {
        'page': fields.Integer(description='Current page number', example=1),
        'per_page': fields.Integer(description='Items per page', example=20),
        'total': fields.Integer(description='Total number of items', example=100),
        'pages': fields.Integer(description='Total number of pages', example=5)
    })
    
    # Document model
    document_model = api.model('Document', {
        'id': fields.String(required=True, description='Document unique ID', example='550e8400-e29b-41d4-a716-446655440000'),
        'filename': fields.String(required=True, description='Original filename', example='invoice.pdf'),
        'file_size': fields.Integer(required=True, description='File size in bytes', example=1024000),
        'content_type': fields.String(required=True, description='MIME type', example='application/pdf'),
        'status': fields.String(
            required=True, 
            description='Processing status', 
            enum=['uploaded', 'processing', 'completed', 'failed'],
            example='completed'
        ),
        'document_type': fields.String(description='Document type', example='invoice'),
        'created_at': fields.DateTime(required=True, description='Creation timestamp'),
        'updated_at': fields.DateTime(required=True, description='Last update timestamp'),
        'processed_at': fields.DateTime(description='Processing completion timestamp'),
        'extracted_text': fields.String(description='Extracted text preview (first 500 chars)')
    })
    
    # Extracted field model
    extracted_field_model = api.model('ExtractedField', {
        'field_name': fields.String(required=True, description='Field name', example='invoice_number'),
        'field_value': fields.String(description='Extracted value', example='INV-2024-001'),
        'confidence': fields.Float(required=True, description='Confidence score (0-1)', example=0.95),
        'data_type': fields.String(
            required=True, 
            description='Data type',
            enum=['text', 'number', 'date', 'currency', 'email', 'phone'],
            example='text'
        ),
        'is_validated': fields.Boolean(required=True, description='Manual validation flag', example=False),
        'validation_errors': fields.List(fields.String, description='Validation errors if any'),
        'updated_at': fields.DateTime(required=True, description='Last update timestamp')
    })
    
    # Document with extracted data model
    document_detail_model = api.inherit('DocumentDetail', document_model, {
        'extracted_fields': fields.Raw(
            description='Dictionary of extracted fields', 
            example={
                'invoice_number': {
                    'field_value': 'INV-2024-001',
                    'confidence': 0.95,
                    'data_type': 'text',
                    'is_validated': False
                }
            }
        )
    })
    
    # Document list response model
    document_list_response = api.model('DocumentListResponse', {
        'documents': fields.List(fields.Nested(document_model)),
        'pagination': fields.Nested(pagination_model)
    })
    
    # Upload response model
    upload_response_model = api.inherit('UploadResponse', document_model, {
        'message': fields.String(description='Response message', example='Document uploaded and processing started')
    })
    
    # Error model
    error_model = api.model('Error', {
        'error': fields.String(required=True, description='Error message', example='File type not allowed')
    })
    
    # Success message model
    success_model = api.model('Success', {
        'message': fields.String(required=True, description='Success message', example='Operation completed successfully')
    })
    
    # Processing status model
    processing_status_model = api.model('ProcessingStatus', {
        'message': fields.String(required=True, description='Status message', example='Processing started'),
        'status': fields.String(required=True, description='Current status', example='processing')
    })
    
    # Health check model
    health_model = api.model('Health', {
        'status': fields.String(required=True, description='Health status', example='healthy'),
        'timestamp': fields.DateTime(required=True, description='Current timestamp'),
        'version': fields.String(required=True, description='API version', example='1.0.0'),
        'database': fields.String(description='Database connection status', example='connected'),
        'storage': fields.String(description='Storage availability', example='available')
    })
    
    # Define request parsers
    
    # List documents parser
    list_parser = reqparse.RequestParser()
    list_parser.add_argument('page', type=int, default=1, help='Page number (default: 1)')
    list_parser.add_argument('per_page', type=int, default=20, help='Items per page (default: 20, max: 100)')
    list_parser.add_argument('status', type=str, choices=['uploaded', 'processing', 'completed', 'failed'], 
                            help='Filter by status')
    
    # Upload parser
    upload_parser = reqparse.RequestParser()
    upload_parser.add_argument('file', type=FileStorage, location='files', required=True, 
                              help='Document file (PDF, PNG, JPG, etc.)')
    upload_parser.add_argument('auto_process', type=bool, default=True, 
                              help='Automatically start processing (default: true)')
    upload_parser.add_argument('document_type', type=str, 
                              choices=['invoice', 'receipt', 'contract', 'purchase_order'],
                              help='Document type for better extraction')
    
    # Define API endpoints
    
    @documents_ns.route('')
    class DocumentList(Resource):
        @documents_ns.doc('list_documents', 
                          description='List all documents with optional filtering and pagination')
        @documents_ns.expect(list_parser)
        @documents_ns.marshal_with(document_list_response)
        @documents_ns.response(200, 'Success')
        @documents_ns.response(500, 'Internal server error', error_model)
        def get(self):
            """List all documents with pagination"""
            try:
                args = list_parser.parse_args()
                page = args['page']
                per_page = min(args['per_page'], 100)
                status = args['status']
                
                query = Document.query
                
                if status:
                    query = query.filter(Document.status == status)
                
                documents = query.order_by(Document.created_at.desc()).paginate(
                    page=page, per_page=per_page, error_out=False
                )
                
                return {
                    'documents': [doc.to_dict() for doc in documents.items],
                    'pagination': {
                        'page': page,
                        'per_page': per_page,
                        'total': documents.total,
                        'pages': documents.pages
                    }
                }
                
            except Exception as e:
                logger.error(f"Error listing documents: {str(e)}")
                api.abort(500, 'Failed to list documents')
        
        @documents_ns.doc('upload_document',
                          description='Upload a new document for processing')
        @documents_ns.expect(upload_parser)
        @documents_ns.marshal_with(upload_response_model, code=201)
        @documents_ns.response(201, 'Document uploaded successfully')
        @documents_ns.response(400, 'Bad request - Invalid file', error_model)
        @documents_ns.response(500, 'Internal server error', error_model)
        def post(self):
            """Upload a new document"""
            try:
                args = upload_parser.parse_args()
                file = args['file']
                
                if not file:
                    api.abort(400, 'No file provided')
                
                if file.filename == '':
                    api.abort(400, 'No file selected')
                
                # Validate file
                validation_error = validate_file(file)
                if validation_error:
                    api.abort(400, validation_error)
                
                # Get optional parameters
                auto_process = args.get('auto_process', True)
                document_type = args.get('document_type')
                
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
                
                return response_data, 201
                
            except Exception as e:
                logger.error(f"Upload error: {str(e)}")
                api.abort(500, f'Upload failed: {str(e)}')
    
    @documents_ns.route('/<string:document_id>')
    @documents_ns.param('document_id', 'Document unique identifier')
    class DocumentDetail(Resource):
        @documents_ns.doc('get_document',
                          description='Get detailed information about a specific document including extracted data')
        @documents_ns.marshal_with(document_detail_model)
        @documents_ns.response(200, 'Success')
        @documents_ns.response(404, 'Document not found', error_model)
        def get(self, document_id):
            """Get a specific document with extracted data"""
            try:
                document = Document.query.get(document_id)
                if not document:
                    api.abort(404, 'Document not found')
                
                # Get document data
                doc_data = document.to_dict()
                
                # Get extracted data
                extracted_fields = {}
                for data in document.extracted_data:
                    extracted_fields[data.field_name] = data.to_dict()
                
                doc_data['extracted_fields'] = extracted_fields
                
                return doc_data
                
            except Exception as e:
                logger.error(f"Error getting document {document_id}: {str(e)}")
                api.abort(404, 'Document not found')
        
        @documents_ns.doc('delete_document',
                          description='Delete a document and all associated data')
        @documents_ns.response(200, 'Document deleted successfully', success_model)
        @documents_ns.response(404, 'Document not found', error_model)
        @documents_ns.response(500, 'Delete failed', error_model)
        def delete(self, document_id):
            """Delete a document and its associated data"""
            try:
                document = Document.query.get(document_id)
                if not document:
                    api.abort(404, 'Document not found')
                
                # Delete file from filesystem
                import os
                if os.path.exists(document.file_path):
                    os.remove(document.file_path)
                
                # Delete from database (cascades to extracted_data)
                db.session.delete(document)
                db.session.commit()
                
                logger.info(f"Deleted document {document_id}")
                
                return {'message': 'Document deleted successfully'}
                
            except Exception as e:
                logger.error(f"Delete error for document {document_id}: {str(e)}")
                api.abort(500, 'Delete failed')
    
    @documents_ns.route('/<string:document_id>/process')
    @documents_ns.param('document_id', 'Document unique identifier')
    class DocumentProcess(Resource):
        @documents_ns.doc('process_document',
                          description='Start or restart processing for a document')
        @documents_ns.marshal_with(processing_status_model)
        @documents_ns.response(200, 'Processing started')
        @documents_ns.response(404, 'Document not found', error_model)
        @documents_ns.response(500, 'Processing failed', error_model)
        def post(self, document_id):
            """Start processing a document"""
            try:
                document = Document.query.get(document_id)
                if not document:
                    api.abort(404, 'Document not found')
                
                if document.status == 'processing':
                    return {
                        'message': 'Document is already being processed',
                        'status': document.status
                    }
                
                # Update status
                document.status = 'processing'
                db.session.commit()
                
                # Start extraction
                extraction_service = ExtractionService()
                extraction_service.process_document(document)
                
                return {
                    'message': 'Processing started',
                    'status': document.status
                }
                
            except Exception as e:
                logger.error(f"Processing error for document {document_id}: {str(e)}")
                api.abort(500, 'Processing failed')
    
    @documents_ns.route('/<string:document_id>/extracted-data')
    @documents_ns.param('document_id', 'Document unique identifier')
    class ExtractedDataUpdate(Resource):
        @documents_ns.doc('update_extracted_data',
                          description='Update or add extracted data fields for a document')
        @documents_ns.expect(api.model('ExtractedDataUpdate', {
            'field_name': fields.String(description='Field value to update', example='INV-2024-002')
        }), validate=False)
        @documents_ns.response(200, 'Data updated successfully', success_model)
        @documents_ns.response(400, 'No data provided', error_model)
        @documents_ns.response(404, 'Document not found', error_model)
        @documents_ns.response(500, 'Update failed', error_model)
        def put(self, document_id):
            """Update extracted data fields"""
            try:
                document = Document.query.get(document_id)
                if not document:
                    api.abort(404, 'Document not found')
                
                data = request.get_json()
                
                if not data:
                    api.abort(400, 'No data provided')
                
                # Update or create extracted data fields
                for field_name, field_value in data.items():
                    extracted_data = ExtractedData.query.filter_by(
                        document_id=document_id,
                        field_name=field_name
                    ).first()
                    
                    if extracted_data:
                        extracted_data.field_value = field_value
                        extracted_data.confidence = 1.0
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
                
                return {'message': 'Data updated successfully'}
                
            except Exception as e:
                logger.error(f"Update error for document {document_id}: {str(e)}")
                api.abort(500, 'Update failed')
    
    @health_ns.route('')
    class HealthCheck(Resource):
        @health_ns.doc('health_check',
                       description='Check API health status and connectivity')
        @health_ns.marshal_with(health_model)
        @health_ns.response(200, 'Service is healthy')
        def get(self):
            """Check API health status"""
            from datetime import datetime
            import os
            
            health_status = {
                'status': 'healthy',
                'timestamp': datetime.utcnow(),
                'version': '1.0.0'
            }
            
            # Check database connectivity
            try:
                db.session.execute('SELECT 1')
                health_status['database'] = 'connected'
            except:
                health_status['database'] = 'disconnected'
                health_status['status'] = 'degraded'
            
            # Check storage availability
            upload_folder = app.config.get('UPLOAD_FOLDER', 'uploads')
            if os.path.exists(upload_folder) and os.access(upload_folder, os.W_OK):
                health_status['storage'] = 'available'
            else:
                health_status['storage'] = 'unavailable'
                health_status['status'] = 'degraded'
            
            return health_status
    
    return api