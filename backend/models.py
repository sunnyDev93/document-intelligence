from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import uuid
import json

db = SQLAlchemy()

class Document(db.Model):
    """Document model for storing uploaded files and their metadata."""
    
    __tablename__ = 'documents'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.Integer, nullable=False)
    content_type = db.Column(db.String(100), nullable=False)
    
    # Processing status
    status = db.Column(db.String(20), default='uploaded')
    
    # Extracted content
    extracted_text = db.Column(db.Text)
    document_type = db.Column(db.String(50))
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    processed_at = db.Column(db.DateTime)
    
    # Relationships
    extracted_data = db.relationship('ExtractedData', backref='document', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        """Convert document to dictionary."""
        return {
            'id': self.id,
            'filename': self.original_filename,
            'file_size': self.file_size,
            'content_type': self.content_type,
            'status': self.status,
            'document_type': self.document_type,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'processed_at': self.processed_at.isoformat() if self.processed_at else None,
            'extracted_text': self.extracted_text[:500] + '...' if self.extracted_text and len(self.extracted_text) > 500 else self.extracted_text
        }
    
    def __repr__(self):
        return f'<Document {self.original_filename}>'


class ExtractedData(db.Model):
    """Model for storing extracted data fields from documents."""
    
    __tablename__ = 'extracted_data'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = db.Column(db.String(36), db.ForeignKey('documents.id'), nullable=False)
    
    field_name = db.Column(db.String(100), nullable=False)
    field_value = db.Column(db.Text)
    confidence = db.Column(db.Float, default=0.0)
    data_type = db.Column(db.String(20), default='text')
    
    # Validation
    is_validated = db.Column(db.Boolean, default=False)
    validation_errors = db.Column(db.Text)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Unique constraint to prevent duplicate fields per document
    __table_args__ = (db.UniqueConstraint('document_id', 'field_name', name='unique_document_field'),)
    
    def to_dict(self):
        """Convert extracted data to dictionary."""
        validation_errors = []
        if self.validation_errors:
            try:
                validation_errors = json.loads(self.validation_errors)
            except:
                validation_errors = []
        
        return {
            'field_name': self.field_name,
            'field_value': self.field_value,
            'confidence': round(self.confidence, 3),
            'data_type': self.data_type,
            'is_validated': self.is_validated,
            'validation_errors': validation_errors,
            'updated_at': self.updated_at.isoformat()
        }
    
    def set_validation_errors(self, errors):
        """Set validation errors as JSON."""
        self.validation_errors = json.dumps(errors) if errors else None
    
    def get_validation_errors(self):
        """Get validation errors from JSON."""
        if not self.validation_errors:
            return []
        try:
            return json.loads(self.validation_errors)
        except:
            return []
    
    def __repr__(self):
        return f'<ExtractedData {self.field_name}: {self.field_value}>'