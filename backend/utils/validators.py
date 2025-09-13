import os
from flask import current_app

def validate_file(file):
    """Validate uploaded file."""
    if not file or file.filename == '':
        return "No file selected"
    
    filename = file.filename.lower()
    allowed_extensions = current_app.config.get('ALLOWED_EXTENSIONS', set())
    
    if not any(filename.endswith(f'.{ext}') for ext in allowed_extensions):
        return f"File type not allowed. Supported types: {', '.join(allowed_extensions)}"
    
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    max_size = current_app.config.get('MAX_CONTENT_LENGTH', 16 * 1024 * 1024)
    if file_size > max_size:
        return f"File size exceeds limit of {max_size // (1024*1024)}MB"
    
    if file_size == 0:
        return "File is empty"
    
    return None


def validate_document_data(data):
    """Validate document update data."""
    if not isinstance(data, dict):
        return "Invalid data format"
    
    for field_name, field_value in data.items():
        if not isinstance(field_name, str):
            return "Field names must be strings"
        
        if len(field_name) > 100:
            return "Field name too long"
        
        if isinstance(field_value, str) and len(field_value) > 10000:
            return "Field value too long"
    
    return None