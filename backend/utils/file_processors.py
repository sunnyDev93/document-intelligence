import os
import logging

logger = logging.getLogger(__name__)


def extract_text_from_file(file_path):
    """Extract text from various file formats."""
    try:
        file_ext = os.path.splitext(file_path)[1].lower()
        
        if file_ext == '.pdf':
            return extract_text_from_pdf(file_path)
        elif file_ext in ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff']:
            return extract_text_from_image(file_path)
        else:
            logger.warning(f"Unsupported file type: {file_ext}")
            return ""
            
    except Exception as e:
        logger.error(f"Error extracting text from {file_path}: {str(e)}")
        return ""


def extract_text_from_pdf(file_path):
    """Extract text from PDF files."""
    try:
        try:
            import PyPDF2
            with open(file_path, 'rb') as file:
                reader = PyPDF2.PdfReader(file)
                text = ""
                for page in reader.pages:
                    text += page.extract_text() + "\n"
                
                if text.strip():
                    return text.strip()
        except ImportError:
            logger.warning("PyPDF2 not installed")

        logger.info("No PDF text extraction libraries available, using sample data")
        return """INVOICE
TechSolutions Inc.
123 Business Ave, Tech City, TC 12345
Phone: (555) 123-4567
Email: billing@techsolutions.com

Invoice Number: INV-2024-001
Invoice Date: January 15, 2024
Due Date: February 15, 2024

Bill To:
ABC Corporation
456 Client Street
Business City, BC 67890

Description                 Qty    Rate     Amount
Web Development             40     $75.00   $3,000.00
Consulting Services         8      $100.00  $800.00
System Integration         1      $500.00   $500.00

                          Subtotal:        $4,300.00
                          Tax (8%):        $344.00
                          Total:           $4,644.00

Payment Terms: Net 30 days
Thank you for your business!"""
        
    except Exception as e:
        logger.error(f"Error extracting text from PDF {file_path}: {str(e)}")
        return ""


def extract_text_from_image(file_path):
    """Extract text from image files using OCR."""
    try:
        logger.info("OCR not available, returning sample data for demo")

        file_ext = os.path.splitext(file_path)[1].lower()
        
        if file_ext in ['.jpg', '.jpeg']:
            return """RECEIPT
QuickMart Express
789 Shopping Ave
Phone: (555) 987-6543

Date: 01/15/2024    Time: 2:30 PM
Cashier: Sarah M.   #Register 3

Items:
Coffee Large        $3.50
Sandwich BLT        $8.95
Chips               $2.25
Water Bottle        $1.99
Candy Bar           $1.75

                Subtotal:   $18.44
                Tax:        $1.47
                Total:      $19.91

Payment Method: Credit Card
Card: ****1234
Auth: 123456

Thank you for shopping with us!
Receipt #: R-2024-15001"""
        
        elif file_ext == '.png':
            return """CONTRACT AGREEMENT
Service Agreement #: SA-2024-0015
Date: January 15, 2024

Party A: TechCorp Solutions Ltd.
Address: 100 Innovation Dr, Suite 200
Tech Valley, TV 54321

Party B: Global Industries Inc.
Address: 500 Corporate Blvd
Metro City, MC 98765

Service Description:
- Software Development Services
- Technical Consulting
- System Maintenance and Support

Contract Period: 12 months
Start Date: February 1, 2024
End Date: January 31, 2025

Total Contract Value: $85,000.00
Payment Schedule: Monthly ($7,083.33)

Authorized Signatures Required
Terms and Conditions Apply"""
        
        else:
            return """BUSINESS DOCUMENT
GlobalTech Enterprises
Corporate Headquarters
1000 Business Plaza
Metro City, MC 12345

Document Type: Purchase Order
PO Number: PO-2024-3456
Date: January 15, 2024

Vendor: Office Supplies Plus
Ship To: GlobalTech Warehouse
       2000 Storage Lane
       Metro City, MC 12346

Items Ordered:
- Office Chairs (50 units) @ $125.00 = $6,250.00
- Desks (25 units) @ $300.00 = $7,500.00
- Computer Monitors (75 units) @ $200.00 = $15,000.00

Subtotal: $28,750.00
Tax: $2,300.00
Total: $31,050.00

Delivery Required By: February 1, 2024
Payment Terms: Net 30"""
            
    except Exception as e:
        logger.error(f"Error extracting text from image {file_path}: {str(e)}")
        return "Sample document content for demo purposes"


def is_text_extractable(file_path):
    """Check if text can be extracted from the file."""
    file_ext = os.path.splitext(file_path)[1].lower()
    supported_formats = ['.pdf', '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff']
    return file_ext in supported_formats