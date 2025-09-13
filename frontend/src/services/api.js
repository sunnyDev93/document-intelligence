const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(message, status, response = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.response = response;
  }
}

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  
  let data;
  try {
    data = isJson ? await response.json() : await response.text();
  } catch (error) {
    console.error('Error parsing response:', error);
    data = null;
  }

  if (!response.ok) {
    const errorMessage = isJson && data?.error 
      ? data.error 
      : isJson && data?.message 
      ? data.message 
      : `HTTP error! status: ${response.status}`;
    
    throw new ApiError(errorMessage, response.status, data);
  }

  return data;
};

const createRequestConfig = (options = {}) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
};

const api = {
  async health() {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
    return handleResponse(response);
  },

  async getDocuments(params = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    const queryString = queryParams.toString();
    const url = `${API_BASE_URL}/documents${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url);
    return handleResponse(response);
  },

  async uploadDocument(file, options = {}) {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options.documentType) {
      formData.append('document_type', options.documentType);
    }
    
    if (options.autoProcess !== undefined) {
      formData.append('auto_process', options.autoProcess ? 'true' : 'false');
    }

    if (options.metadata) {
      formData.append('metadata', JSON.stringify(options.metadata));
    }

    const config = createRequestConfig({
      method: 'POST',
      body: formData,
    });

    const response = await fetch(`${API_BASE_URL}/documents`, config);
    const result = await handleResponse(response);
    
    return {
      ...result,
      documentId: result.id || result.document_id
    };
  },

  async getDocument(documentId) {
    if (!documentId) {
      throw new ApiError('Document ID is required', 400);
    }

    const response = await fetch(`${API_BASE_URL}/documents/${documentId}`);
    return handleResponse(response);
  },

  async processDocument(documentId) {
    if (!documentId) {
      throw new ApiError('Document ID is required', 400);
    }

    const config = createRequestConfig({
      method: 'POST',
    });

    const response = await fetch(`${API_BASE_URL}/documents/${documentId}/process`, config);
    return handleResponse(response);
  },

  async updateExtractedData(documentId, data) {
    if (!documentId) {
      throw new ApiError('Document ID is required', 400);
    }

    if (!data || typeof data !== 'object') {
      throw new ApiError('Update data is required and must be an object', 400);
    }

    const config = createRequestConfig({
      method: 'PUT',
      body: JSON.stringify(data),
    });

    const response = await fetch(`${API_BASE_URL}/documents/${documentId}/extracted-data`, config);
    return handleResponse(response);
  },

  async deleteDocument(documentId) {
    if (!documentId) {
      throw new ApiError('Document ID is required', 400);
    }

    const config = createRequestConfig({
      method: 'DELETE',
    });

    const response = await fetch(`${API_BASE_URL}/documents/${documentId}`, config);
    return handleResponse(response);
  },

  async batchProcessDocuments(documentIds) {
    if (!Array.isArray(documentIds) || documentIds.length === 0) {
      throw new ApiError('Document IDs array is required', 400);
    }

    const config = createRequestConfig({
      method: 'POST',
      body: JSON.stringify({ document_ids: documentIds }),
    });

    const response = await fetch(`${API_BASE_URL}/documents/batch/process`, config);
    return handleResponse(response);
  },

  async checkConnection() {
    try {
      await this.health();
      return { connected: true, error: null };
    } catch (error) {
      return { 
        connected: false, 
        error: error.message || 'Connection failed' 
      };
    }
  },

  getDownloadUrl(documentId) {
    return `${API_BASE_URL}/documents/${documentId}/download`;
  },

  getWebSocketUrl() {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = API_BASE_URL.replace('http:', wsProtocol).replace('https:', wsProtocol);
    return `${wsUrl}/ws`;
  }
};

export { ApiError };
export default api;