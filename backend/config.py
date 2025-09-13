import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base configuration."""
    
    # Security
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    
    # Database
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///documents.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # File Upload
    UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER') or 'uploads'
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB
    ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'gif', 'bmp', 'tiff'}
    
    # CORS
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000').split(',')
    
    # AI/LLM Configuration - OpenRouter Support
    OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY')
    OPENROUTER_API_KEY = os.environ.get('OPENROUTER_API_KEY')

    # LLM API Configuration
    LLM_API_URL = os.environ.get('LLM_API_URL', 'https://openrouter.ai/api/v1')
    LLM_MODEL = os.environ.get('LLM_MODEL', 'openai/gpt-3.5-turbo')
    LLM_TEMPERATURE = float(os.environ.get('LLM_TEMPERATURE', '0.1'))
    LLM_MAX_TOKENS = int(os.environ.get('LLM_MAX_TOKENS', '2000'))
    LLM_TIMEOUT = int(os.environ.get('LLM_TIMEOUT', '60'))
    LLM_RETRY_ATTEMPTS = int(os.environ.get('LLM_RETRY_ATTEMPTS', '3'))
    
    # Processing
    PROCESSING_TIMEOUT = int(os.environ.get('PROCESSING_TIMEOUT', '60'))
    
    # Debug
    DEBUG = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'

    @staticmethod
    def get_api_key():
        """Get the appropriate API key based on configuration."""
        openrouter_key = os.environ.get('OPENROUTER_API_KEY')
        openai_key = os.environ.get('OPENAI_API_KEY')
        
        if openrouter_key:
            return openrouter_key
        elif openai_key:
            return openai_key
        return None
    
    @staticmethod
    def get_api_url():
        """Get the appropriate API URL."""
        openrouter_key = os.environ.get('OPENROUTER_API_KEY')
        openai_key = os.environ.get('OPENAI_API_KEY')
        
        if openrouter_key:
            return 'https://openrouter.ai/api/v1'
        elif openai_key:
            return 'https://api.openai.com/v1'
        return os.environ.get('LLM_API_URL', 'https://openrouter.ai/api/v1')