from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
import os
import logging
from datetime import datetime

from config import Config
from models import db, Document, ExtractedData
from routes import register_routes

def create_app():
    """Application factory"""
    app = Flask(__name__)
    
    # Configuration
    app.config.from_object(Config)

    # Swagger UI configuration
    app.config['RESTX_MASK_SWAGGER'] = False
    app.config['ERROR_404_HELP'] = False
    app.config['RESTX_VALIDATE'] = True
    
    # Initialize extensions
    db.init_app(app)
    migrate = Migrate(app, db)
    
    # CORS
    CORS(app, origins=app.config['CORS_ORIGINS'])
    
    # Create upload directory
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Import and initialize Swagger API documentation
    from swagger import create_api_documentation
    api = create_api_documentation(app)
    
    # Register routes
    register_routes(app)
    
    # Create tables
    with app.app_context():
        db.create_all()
    
    # Setup logging
    if not app.debug:
        logging.basicConfig(level=logging.INFO)
        app.logger.info('Document Intelligence Platform startup')
    
    return app

# Health check
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'version': '1.0.0'
    })

if __name__ == '__main__':
    app = create_app()
    
    # Register health check
    app.add_url_rule('/health', 'health', health_check, methods=['GET'])

    print(f"Swagger UI: http://localhost:5000/api/docs")
    
    app.run(
        host='0.0.0.0',
        port=int(os.environ.get('PORT', 5000)),
        debug=app.config.get('DEBUG', False)
    )