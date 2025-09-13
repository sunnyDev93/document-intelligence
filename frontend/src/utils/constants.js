export const DOCUMENT_STATUS = {
  UPLOADED: 'uploaded',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed'
};

export const DOCUMENT_TYPES = {
  INVOICE: 'invoice',
  RECEIPT: 'receipt',
  CONTRACT: 'contract',
  PURCHASE_ORDER: 'purchase_order',
  BANK_STATEMENT: 'bank_statement',
  IDENTITY_DOCUMENT: 'identity_document',
  MEDICAL_RECORD: 'medical_record',
  TAX_DOCUMENT: 'tax_document',
  INSURANCE_CLAIM: 'insurance_claim',
  OTHER: 'other'
};

export const SUPPORTED_FILE_TYPES = {
  'application/pdf': {
    extension: '.pdf',
    name: 'PDF Document',
    maxSize: 16 * 1024 * 1024,
    description: 'Portable Document Format'
  },
  'image/png': {
    extension: '.png',
    name: 'PNG Image',
    maxSize: 10 * 1024 * 1024,
    description: 'Portable Network Graphics'
  },
  'image/jpeg': {
    extension: '.jpg',
    name: 'JPEG Image',
    maxSize: 10 * 1024 * 1024,
    description: 'Joint Photographic Experts Group'
  },
  'image/jpg': {
    extension: '.jpg',
    name: 'JPG Image',
    maxSize: 10 * 1024 * 1024,
    description: 'Joint Photographic Experts Group'
  },
  'image/gif': {
    extension: '.gif',
    name: 'GIF Image',
    maxSize: 5 * 1024 * 1024,
    description: 'Graphics Interchange Format'
  },
  'image/bmp': {
    extension: '.bmp',
    name: 'BMP Image',
    maxSize: 10 * 1024 * 1024,
    description: 'Bitmap Image File'
  },
  'image/tiff': {
    extension: '.tiff',
    name: 'TIFF Image',
    maxSize: 15 * 1024 * 1024,
    description: 'Tagged Image File Format'
  }
};

export const FILE_SIZE_LIMITS = {
  MAX_SIZE: 16 * 1024 * 1024,
  RECOMMENDED_SIZE: 5 * 1024 * 1024,
  MIN_SIZE: 1024
};

export const CONFIDENCE_LEVELS = {
  HIGH: {
    min: 0.8,
    label: 'High',
    color: 'green',
    description: 'Very reliable extraction'
  },
  MEDIUM: {
    min: 0.6,
    max: 0.79,
    label: 'Medium',
    color: 'yellow',
    description: 'Moderately reliable extraction'
  },
  LOW: {
    max: 0.59,
    label: 'Low',
    color: 'red',
    description: 'May require manual verification'
  }
};

export const DATA_TYPES = {
  TEXT: 'text',
  NUMBER: 'number',
  DATE: 'date',
  CURRENCY: 'currency',
  EMAIL: 'email',
  PHONE: 'phone',
  URL: 'url',
  BOOLEAN: 'boolean'
};

export const COMMON_FIELDS = {
  INVOICE_NUMBER: 'invoice_number',
  INVOICE_DATE: 'invoice_date',
  DUE_DATE: 'due_date',
  TOTAL_AMOUNT: 'total_amount',
  TAX_AMOUNT: 'tax_amount',
  SUBTOTAL: 'subtotal',
  COMPANY_NAME: 'company_name',
  CUSTOMER_NAME: 'customer_name',
  EMAIL: 'email',
  PHONE: 'phone',
  ADDRESS: 'address',
  PO_NUMBER: 'po_number',
  PAYMENT_TERMS: 'payment_terms',
  CURRENCY: 'currency'
};

export const API_ENDPOINTS = {
  BASE: '/api',
  HEALTH: '/health',
  DOCUMENTS: '/documents',
  UPLOAD: '/documents',
  PROCESS: (id) => `/documents/${id}/process`,
  EXTRACTED_DATA: (id) => `/documents/${id}/extracted-data`,
  DELETE: (id) => `/documents/${id}`,
  BATCH_PROCESS: '/documents/batch/process'
};

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_SIZE: 20,
  MAX_SIZE: 100,
  SIZES: [10, 20, 50, 100]
};

export const POLLING = {
  INTERVAL: 2000,
  MAX_ATTEMPTS: 150,
  TIMEOUT: 300000
};

export const UI_CONFIG = {
  TOAST_DURATION: 5000,
  DEBOUNCE_DELAY: 300,
  ANIMATION_DURATION: 200,
  MAX_FILENAME_LENGTH: 50,
  MAX_PREVIEW_TEXT_LENGTH: 500
};

export const STATUS_COLORS = {
  [DOCUMENT_STATUS.UPLOADED]: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200'
  },
  [DOCUMENT_STATUS.PROCESSING]: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-200'
  },
  [DOCUMENT_STATUS.COMPLETED]: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200'
  },
  [DOCUMENT_STATUS.FAILED]: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200'
  }
};

export const ERROR_MESSAGES = {
  UPLOAD_FAILED: 'Failed to upload document',
  PROCESSING_FAILED: 'Failed to process document',
  NETWORK_ERROR: 'Network connection error',
  FILE_TOO_LARGE: 'File size exceeds maximum limit',
  INVALID_FILE_TYPE: 'File type not supported',
  EMPTY_FILE: 'File is empty',
  API_ERROR: 'Server error occurred',
  UNKNOWN_ERROR: 'An unexpected error occurred'
};

export const SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'Document uploaded successfully',
  PROCESSING_COMPLETE: 'Document processing completed',
  DATA_SAVED: 'Data saved successfully',
  DOCUMENT_DELETED: 'Document deleted successfully'
};

export const FEATURES = {
  BATCH_PROCESSING: true,
  REAL_TIME_UPDATES: true,
  DOWNLOAD_DOCUMENTS: false,
  DOCUMENT_PREVIEW: false,
  ADVANCED_SEARCH: false,
  EXPORT_DATA: false,
  WEBHOOKS: false,
  API_KEYS: false
};

export const DEBUG = {
  ENABLED: import.meta.env.DEV,
  API_LOGGING: import.meta.env.DEV,
  PERFORMANCE_MONITORING: false
};

export const EXTERNAL_SERVICES = {
  ANALYTICS: {
    ENABLED: false,
    GOOGLE_ANALYTICS_ID: null
  },
  ERROR_TRACKING: {
    ENABLED: false,
    SENTRY_DSN: null
  },
  MONITORING: {
    ENABLED: false,
    DATADOG_KEY: null
  }
};

export const STORAGE_KEYS = {
  THEME: 'doc_intelligence_theme',
  USER_PREFERENCES: 'doc_intelligence_preferences',
  RECENT_UPLOADS: 'doc_intelligence_recent',
  DRAFT_DATA: 'doc_intelligence_drafts'
};

export const DEFAULTS = {
  DOCUMENT_TYPE: DOCUMENT_TYPES.OTHER,
  AUTO_PROCESS: true,
  PAGE_SIZE: PAGINATION.DEFAULT_SIZE,
  SORT_ORDER: 'desc',
  SORT_BY: 'created_at'
};

export const VALIDATION = {
  FILENAME: {
    MIN_LENGTH: 1,
    MAX_LENGTH: 255,
    INVALID_CHARS: /[<>:"/\\|?*]/g
  },
  FIELD_VALUE: {
    MAX_LENGTH: 10000
  },
  SEARCH_QUERY: {
    MIN_LENGTH: 1,
    MAX_LENGTH: 100
  }
};

export const getFileTypeInfo = (mimeType) => {
  return SUPPORTED_FILE_TYPES[mimeType] || null;
};

export const getConfidenceLevel = (score) => {
  if (score >= CONFIDENCE_LEVELS.HIGH.min) return CONFIDENCE_LEVELS.HIGH;
  if (score >= CONFIDENCE_LEVELS.MEDIUM.min) return CONFIDENCE_LEVELS.MEDIUM;
  return CONFIDENCE_LEVELS.LOW;
};

export const getStatusColor = (status) => {
  return STATUS_COLORS[status] || STATUS_COLORS[DOCUMENT_STATUS.UPLOADED];
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const truncateText = (text, maxLength = UI_CONFIG.MAX_FILENAME_LENGTH) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};