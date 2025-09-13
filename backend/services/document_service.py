import os
import uuid
from datetime import datetime
from werkzeug.utils import secure_filename
from flask import current_app

from models import db, Document
from services.extraction_service import ExtractionService


class DocumentService:
    """Service for document operations."""
    
    def create_document(self, file, document_type=None, auto_process=True):
        """Create a new document from uploaded file."""
        
        original_filename = file.filename
        filename = secure_filename(original_filename)
        
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_')
        filename = f"{timestamp}{filename}"
        
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        file_size = os.path.getsize(file_path)
        content_type = file.content_type or 'application/octet-stream'
        
        document = Document(
            filename=filename,
            original_filename=original_filename,
            file_path=file_path,
            file_size=file_size,
            content_type=content_type,
            document_type=document_type,
            status='uploaded'
        )
        
        db.session.add(document)
        db.session.commit()
        
        if auto_process:
            extraction_service = ExtractionService()
            extraction_service.process_document(document)
        
        return document
    
    def get_document(self, document_id):
        """Get document by ID."""
        return Document.query.get(document_id)
    
    def list_documents(self, page=1, per_page=20, status=None):
        """List documents with pagination and filtering."""
        query = Document.query
        
        if status:
            query = query.filter(Document.status == status)
        
        return query.order_by(Document.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
    
    def delete_document(self, document_id):
        """Delete document and associated files."""
        document = Document.query.get(document_id)
        if not document:
            return False
        
        if os.path.exists(document.file_path):
            os.remove(document.file_path)
        
        db.session.delete(document)
        db.session.commit()
        
        return True