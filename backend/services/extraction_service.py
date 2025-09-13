import os
import json
import re
import logging
import requests
from datetime import datetime
from flask import current_app
from config import Config

from models import db, ExtractedData
from utils.file_processors import extract_text_from_file

logger = logging.getLogger(__name__)


class ExtractionService:
    """Service for extracting structured data from documents using AI."""
    
    def __init__(self):
        self.api_key = Config.get_api_key()
        self.api_url = Config.get_api_url()
        self.model = current_app.config.get('LLM_MODEL', 'openai/gpt-3.5-turbo')
        self.use_ai = bool(self.api_key)
        
        logger.info(f"Initialized ExtractionService - API URL: {self.api_url}, Model: {self.model}, AI Enabled: {self.use_ai}")
    
    def process_document(self, document):
        """Process document and extract structured data."""
        try:
            # Update status
            document.status = 'processing'
            db.session.commit()
            
            # Extract text from file
            extracted_text = extract_text_from_file(document.file_path)
            
            if not extracted_text or len(extracted_text.strip()) < 10:
                document.status = 'failed'
                db.session.commit()
                return False
            
            # Store extracted text
            document.extracted_text = extracted_text

            # Extract structured data
            if self.use_ai:
                extracted_fields = self._extract_with_ai(extracted_text, document.document_type)
            else:
                extracted_fields = self._extract_with_patterns(extracted_text)
            
            # Save extracted fields
            self._save_extracted_fields(document.id, extracted_fields)
            
            # Update document status
            document.status = 'completed'
            document.processed_at = datetime.utcnow()
            db.session.commit()
            
            logger.info(f"Successfully processed document {document.id}")
            return True
            
        except Exception as e:
            logger.error(f"Error processing document {document.id}: {str(e)}")
            document.status = 'failed'
            db.session.commit()
            return False
    
    def _extract_with_ai(self, text, document_type=None):
        """Extract data using AI API (OpenRouter or OpenAI)."""
        try:
            # Determine document type if not provided
            if not document_type:
                document_type = self._classify_document_type(text)
            
            prompt = self._create_extraction_prompt(text, document_type)
            
            headers = {
                'Authorization': f'Bearer {self.api_key}',
                'Content-Type': 'application/json'
            }
            
            if 'openrouter.ai' in self.api_url:
                headers['HTTP-Referer'] = 'https://document-intelligence.local'
                headers['X-Title'] = 'Document Intelligence Platform'
            
            payload = {
                'model': self.model,
                'messages': [
                    {
                        'role': 'system', 
                        'content': 'You are an expert at extracting structured data from documents. Always respond with valid JSON only, no explanations.'
                    },
                    {
                        'role': 'user', 
                        'content': prompt
                    }
                ],
                'temperature': current_app.config.get('LLM_TEMPERATURE', 0.1),
                'max_tokens': current_app.config.get('LLM_MAX_TOKENS', 2000)
            }
            
            response = requests.post(
                f"{self.api_url}/chat/completions",
                headers=headers,
                json=payload,
                timeout=current_app.config.get('LLM_TIMEOUT', 60)
            )
            
            response.raise_for_status()
            result = response.json()
            
            if 'choices' not in result or not result['choices']:
                raise Exception("No choices in API response")
            
            content = result['choices'][0]['message']['content'].strip()
            
            try:
                extracted_data = json.loads(content)
                return self._format_extracted_data(extracted_data)
            except json.JSONDecodeError:
                logger.warning("Failed to parse AI JSON response, falling back to pattern matching")
                return self._extract_with_patterns(text)
                
        except requests.exceptions.RequestException as e:
            logger.error(f"AI API request error: {str(e)}")
            return self._extract_with_patterns(text)
        except Exception as e:
            logger.error(f"AI extraction error: {str(e)}")
            return self._extract_with_patterns(text)
    
    def _extract_with_patterns(self, text):
        """Extract data using regex patterns (fallback method)."""
        extracted_data = {}
        
        patterns = {
            'invoice_number': [
                r'(?i)invoice\s*(?:#|number|no\.?)\s*:?\s*([A-Za-z0-9\-]+)',
                r'(?i)inv\s*(?:#|no\.?)\s*:?\s*([A-Za-z0-9\-]+)'
            ],
            'invoice_date': [
                r'(?i)(?:invoice\s+)?date\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})',
                r'(?i)date\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})'
            ],
            'due_date': [
                r'(?i)due\s*date\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})'
            ],
            'total_amount': [
                r'(?i)(?:total|amount\s+due|grand\s+total)\s*:?\s*\$?([0-9,]+\.?[0-9]*)',
                r'(?i)total\s*:?\s*\$?([0-9,]+\.?[0-9]*)'
            ],
            'company_name': [
                r'(?i)(?:bill\s+to|from|company)\s*:?\s*([A-Za-z\s&.,\-]+?)(?:\n|\r|$)',
                r'^([A-Za-z\s&.,\-]+?)(?:\n|\r)'  # First line often contains company name
            ],
            'email': [
                r'([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})'
            ],
            'phone': [
                r'(\+?1?[- ]?(?:\([0-9]{3}\)|[0-9]{3})[- ]?[0-9]{3}[- ]?[0-9]{4})'
            ],
            'po_number': [
                r'(?i)(?:po|p\.o\.|purchase\s+order)\s*(?:#|number|no\.?)\s*:?\s*([A-Za-z0-9\-]+)'
            ],
            'subtotal': [
                r'(?i)subtotal\s*:?\s*\$?([0-9,]+\.?[0-9]*)'
            ],
            'tax_amount': [
                r'(?i)tax\s*(?:\([^)]*\))?\s*:?\s*\$?([0-9,]+\.?[0-9]*)'
            ]
        }
        
        for field_name, field_patterns in patterns.items():
            for pattern in field_patterns:
                match = re.search(pattern, text, re.MULTILINE)
                if match:
                    value = match.group(1).strip()
                    if value:
                        extracted_data[field_name] = {
                            'value': value,
                            'confidence': 0.75,
                            'data_type': self._determine_data_type(field_name, value)
                        }
                        break
        
        return extracted_data
    
    def _create_extraction_prompt(self, text, document_type):
        """Create extraction prompt for AI."""
        prompts = {
            'invoice': '''
Extract the following information from this invoice text and return ONLY a JSON object with these fields:
{
  "invoice_number": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "invoice_date": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "date"},
  "due_date": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "date"},
  "company_name": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "total_amount": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "currency"},
  "tax_amount": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "currency"},
  "subtotal": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "currency"},
  "po_number": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "email": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "email"},
  "phone": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "phone"}
}

Rules:
- Extract exact values as they appear in the document
- Set confidence based on how clearly the field is identified
- Use null for missing fields with confidence 0
- Return ONLY the JSON, no other text

Document text:
''',
            'receipt': '''
Extract key information from this receipt and return ONLY a JSON object:
{
  "merchant_name": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "transaction_date": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "date"},
  "total_amount": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "currency"},
  "payment_method": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "tax_amount": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "currency"},
  "subtotal": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "currency"}
}

Return ONLY the JSON, no explanations.

Document text:
''',
            'contract': '''
Extract key contract information and return ONLY a JSON object:
{
  "contract_number": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "contract_date": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "date"},
  "party_a": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "party_b": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text"},
  "contract_value": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "currency"},
  "start_date": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "date"},
  "end_date": {"value": "string or null", "confidence": 0.0-1.0, "data_type": "date"}
}

Return ONLY the JSON, no explanations.

Document text:
''',
            'default': '''
Extract key information from this document and return ONLY a JSON object with relevant fields.
Focus on: dates, amounts, numbers, company names, contact information.
Format each field as: {"value": "string or null", "confidence": 0.0-1.0, "data_type": "text|number|date|currency|email|phone"}

Return ONLY the JSON, no explanations.

Document text:
'''
        }
        
        prompt = prompts.get(document_type, prompts['default'])
        return prompt + text
    
    def _classify_document_type(self, text):
        """Simple document type classification."""
        text_lower = text.lower()
        
        if 'invoice' in text_lower:
            return 'invoice'
        elif 'receipt' in text_lower:
            return 'receipt'
        elif any(word in text_lower for word in ['contract', 'agreement', 'terms']):
            return 'contract'
        elif any(word in text_lower for word in ['purchase order', 'p.o.', 'po number']):
            return 'purchase_order'
        else:
            return 'default'
    
    def _format_extracted_data(self, data):
        """Format extracted data to consistent structure."""
        formatted = {}
        
        for field_name, field_data in data.items():
            if isinstance(field_data, dict) and 'value' in field_data:
                formatted[field_name] = {
                    'value': field_data.get('value'),
                    'confidence': min(1.0, max(0.0, float(field_data.get('confidence', 0.5)))),
                    'data_type': field_data.get('data_type', 'text')
                }
            elif isinstance(field_data, dict):
                formatted[field_name] = {
                    'value': field_data.get('value'),
                    'confidence': min(1.0, max(0.0, float(field_data.get('confidence', 0.5)))),
                    'data_type': field_data.get('data_type', 'text')
                }
            else:
                formatted[field_name] = {
                    'value': field_data,
                    'confidence': 0.8,
                    'data_type': self._determine_data_type(field_name, field_data)
                }
        
        return formatted
    
    def _determine_data_type(self, field_name, value):
        """Determine data type based on field name and value."""
        if not value:
            return 'text'
        
        field_name_lower = field_name.lower()
        
        if 'date' in field_name_lower:
            return 'date'
        elif any(word in field_name_lower for word in ['amount', 'total', 'price', 'cost', 'subtotal', 'tax']):
            return 'currency'
        elif any(word in field_name_lower for word in ['number', 'qty', 'quantity']):
            return 'number'
        elif 'email' in field_name_lower:
            return 'email'
        elif 'phone' in field_name_lower:
            return 'phone'
        else:
            return 'text'
    
    def _save_extracted_fields(self, document_id, extracted_fields):
        """Save extracted fields to database."""
        for field_name, field_data in extracted_fields.items():
            if field_data.get('value') is None or field_data.get('value') == '':
                continue
                
            extracted_data = ExtractedData(
                document_id=document_id,
                field_name=field_name,
                field_value=str(field_data['value']),
                confidence=field_data.get('confidence', 0.0),
                data_type=field_data.get('data_type', 'text')
            )
            
            db.session.add(extracted_data)
        
        db.session.commit()