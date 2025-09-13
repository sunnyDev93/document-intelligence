# Document Intelligence Platform - API Documentation

## Overview
This Document Intelligence Platform provides AI-powered document processing and data extraction capabilities through a RESTful API. The API is fully documented with Swagger/OpenAPI specification.

## Swagger UI Access

### Local Development
Once the backend server is running, you can access the interactive Swagger documentation at:
```
http://localhost:5000/api/docs
```

### Features of Swagger UI
- **Interactive API Explorer**: Test API endpoints directly from the browser
- **Complete API Reference**: View all available endpoints, parameters, and response models
- **Try It Out**: Execute API calls with real data
- **Response Examples**: See example responses for each endpoint
- **Model Schemas**: View detailed schema definitions for request/response bodies

## API Endpoints Overview

### Document Operations

#### 1. List Documents
- **GET** `/api/documents`
- Query Parameters:
  - `page`: Page number (default: 1)
  - `per_page`: Items per page (default: 20, max: 100)
  - `status`: Filter by status (uploaded/processing/completed/failed)

#### 2. Upload Document
- **POST** `/api/documents`
- Form Data:
  - `file`: Document file (required)
  - `auto_process`: Auto-start processing (default: true)
  - `document_type`: Type hint for better extraction

#### 3. Get Document Details
- **GET** `/api/documents/{document_id}`
- Returns document metadata and extracted fields

#### 4. Delete Document
- **DELETE** `/api/documents/{document_id}`
- Removes document and all associated data

#### 5. Process Document
- **POST** `/api/documents/{document_id}/process`
- Manually trigger document processing

#### 6. Update Extracted Data
- **PUT** `/api/documents/{document_id}/extracted-data`
- Update or validate extracted fields

### Health Check
- **GET** `/api/health`
- Check API status, database connectivity, and storage availability

## Using Swagger UI

### Testing Endpoints

1. **Navigate to Swagger UI**
   ```
   http://localhost:5000/api/docs
   ```

2. **Expand an endpoint** by clicking on it

3. **Click "Try it out"** button

4. **Fill in parameters** (if required)

5. **Click "Execute"** to send the request

6. **View the response** in the Response section

### Example: Upload a Document

1. Go to `POST /api/documents`
2. Click "Try it out"
3. Click "Choose File" and select a PDF or image
4. Set `auto_process` to `true`
5. Click "Execute"
6. View the response with document ID and status

## Response Models

### Document Model
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "filename": "invoice.pdf",
  "file_size": 1024000,
  "content_type": "application/pdf",
  "status": "completed",
  "document_type": "invoice",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:35:00Z",
  "processed_at": "2024-01-15T10:35:00Z",
  "extracted_text": "Invoice content preview..."
}
```

### Extracted Field Model
```json
{
  "field_name": "invoice_number",
  "field_value": "INV-2024-001",
  "confidence": 0.95,
  "data_type": "text",
  "is_validated": false,
  "validation_errors": [],
  "updated_at": "2024-01-15T10:35:00Z"
}
```

## Status Codes

- **200**: Success
- **201**: Created (successful upload)
- **400**: Bad Request (validation error)
- **404**: Not Found
- **500**: Internal Server Error

## Authentication
Currently, the API does not require authentication. In production, consider implementing:
- API Key authentication
- JWT tokens
- OAuth 2.0

## Rate Limiting
No rate limiting is currently implemented. For production use, consider adding:
- Request throttling
- IP-based rate limits
- User-based quotas

## Development Setup

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Environment Variables
Create a `.env` file:
```env
# Flask Configuration
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=your-secret-key

# Database
DATABASE_URL=sqlite:///documents.db

# AI/LLM Configuration (Optional)
OPENROUTER_API_KEY=your-api-key
# OR
OPENAI_API_KEY=your-api-key

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

### Run the Server
```bash
python app.py
```

### Access Points
- API Server: `http://localhost:5000`
- Swagger UI: `http://localhost:5000/api/docs`
- Frontend: `http://localhost:3000`

## Testing with cURL

### Upload a document
```bash
curl -X POST http://localhost:5000/api/documents \
  -F "file=@invoice.pdf" \
  -F "auto_process=true" \
  -F "document_type=invoice"
```

### List documents
```bash
curl http://localhost:5000/api/documents?page=1&per_page=10&status=completed
```

### Get document details
```bash
curl http://localhost:5000/api/documents/{document_id}
```

## Postman Collection
You can import the Swagger specification into Postman:
1. Open Postman
2. Click "Import"
3. Enter: `http://localhost:5000/api/docs`
4. Import as OpenAPI 3.0

## Production Deployment

### Using Gunicorn
```bash
gunicorn -w 4 -b 0.0.0.0:5000 "app:create_app()"
```

### Docker Support
Create a `Dockerfile`:
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:create_app()"]
```

## Support
For issues or questions:
- Check Swagger documentation at `/api/docs`
- Review error messages in responses
- Check server logs for detailed errors
