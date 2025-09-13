import { useState, useCallback, useRef } from 'react';
import api, { ApiError } from '../services/api';

export const useDocuments = () => {
  // State management
  const [documents, setDocuments] = useState([]);
  const [currentDocument, setCurrentDocument] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [loading, setLoading] = useState({
    list: false,
    upload: false,
    process: false,
    update: false,
  });
  const [error, setError] = useState(null);
  
  // Polling management
  const pollingIntervals = useRef(new Map());

  // Helper function to update loading state
  const setLoadingState = useCallback((key, value) => {
    setLoading(prev => ({ ...prev, [key]: value }));
  }, []);

  // Helper function to handle errors
  const handleError = useCallback((error, context = '') => {
    const errorMessage = error instanceof ApiError 
      ? error.message 
      : error.message || 'An unexpected error occurred';
    
    const fullMessage = context ? `${context}: ${errorMessage}` : errorMessage;
    setError(fullMessage);
    console.error('API Error:', { context, error });
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Fetch documents with filtering and pagination
  const fetchDocuments = useCallback(async (params = {}) => {
    setLoadingState('list', true);
    clearError();
    
    try {
      const response = await api.getDocuments(params);
      setDocuments(response.documents || []);
      return response;
    } catch (err) {
      handleError(err, 'Failed to fetch documents');
      return { documents: [], pagination: { page: 1, size: 20, total: 0, pages: 0 } };
    } finally {
      setLoadingState('list', false);
    }
  }, [setLoadingState, clearError, handleError]);

  // Upload document
  const uploadDocument = useCallback(async (file, options = {}) => {
    setLoadingState('upload', true);
    clearError();
    
    try {
      const response = await api.uploadDocument(file, options);
      
      // Refresh document list after successful upload
      await fetchDocuments();
      
      return response;
    } catch (err) {
      handleError(err, 'Upload failed');
      throw err; // Re-throw to allow calling component to handle
    } finally {
      setLoadingState('upload', false);
    }
  }, [setLoadingState, clearError, handleError, fetchDocuments]);

  // Start polling for document status
  const startPolling = useCallback((documentId) => {
    // Clear existing polling for this document
    if (pollingIntervals.current.has(documentId)) {
      clearInterval(pollingIntervals.current.get(documentId));
    }

    const pollDocument = async () => {
      try {
        const response = await api.getDocument(documentId);
        
        // Update current document if it's the one being polled
        if (currentDocument && currentDocument.id === documentId) {
          setCurrentDocument(response);
          
          // Update extracted data if available
          if (response.extracted_fields) {
            setExtractedData({
              document_id: response.id,
              document_type: response.document_type,
              extracted_fields: response.extracted_fields,
              overall_confidence_score: response.overall_confidence_score
            });
          }
        }

        // Update in documents list
        setDocuments(prev => 
          prev.map(doc => 
            doc.id === documentId 
              ? { ...doc, status: response.status, processed_at: response.processed_at }
              : doc
          )
        );

        // Stop polling if processing is complete or failed
        if (!['processing', 'uploaded'].includes(response.status)) {
          if (pollingIntervals.current.has(documentId)) {
            clearInterval(pollingIntervals.current.get(documentId));
            pollingIntervals.current.delete(documentId);
          }
        }
        
      } catch (err) {
        console.warn('Polling error for document', documentId, ':', err.message);
        
        // Stop polling on persistent errors
        if (pollingIntervals.current.has(documentId)) {
          clearInterval(pollingIntervals.current.get(documentId));
          pollingIntervals.current.delete(documentId);
        }
      }
    };

    // Start polling every 2 seconds
    const intervalId = setInterval(pollDocument, 2000);
    pollingIntervals.current.set(documentId, intervalId);
    
    // Initial poll
    pollDocument();
  }, [currentDocument]);

  // Stop polling for a document
  const stopPolling = useCallback((documentId) => {
    if (pollingIntervals.current.has(documentId)) {
      clearInterval(pollingIntervals.current.get(documentId));
      pollingIntervals.current.delete(documentId);
    }
  }, []);

  // Select and load document details
  const selectDocument = useCallback(async (documentId) => {
    if (!documentId) {
      setCurrentDocument(null);
      setExtractedData(null);
      return;
    }

    setLoadingState('process', true);
    clearError();
    
    try {
      const response = await api.getDocument(documentId);
      setCurrentDocument(response);
      
      // Set extracted data if available
      if (response.extracted_fields) {
        setExtractedData({
          document_id: response.id,
          document_type: response.document_type,
          extracted_fields: response.extracted_fields,
          overall_confidence_score: response.overall_confidence_score
        });
      } else {
        setExtractedData(null);
      }

      // Start polling if document is still processing
      if (['processing', 'uploaded'].includes(response.status)) {
        startPolling(documentId);
      }
      
    } catch (err) {
      handleError(err, 'Failed to load document');
      setCurrentDocument(null);
      setExtractedData(null);
    } finally {
      setLoadingState('process', false);
    }
  }, [setLoadingState, clearError, handleError, startPolling]);

  // Process document
  const processDocument = useCallback(async (documentId) => {
    setLoadingState('process', true);
    clearError();
    
    try {
      await api.processDocument(documentId);
      
      // Update document status in list
      setDocuments(prev => 
        prev.map(doc => 
          doc.id === documentId 
            ? { ...doc, status: 'processing' }
            : doc
        )
      );

      // Start polling for status updates
      startPolling(documentId);
      
    } catch (err) {
      handleError(err, 'Failed to start processing');
      throw err;
    } finally {
      setLoadingState('process', false);
    }
  }, [setLoadingState, clearError, handleError, startPolling]);

  // Update extracted data
  const updateExtractedData = useCallback(async (documentId, data) => {
    setLoadingState('update', true);
    clearError();
    
    try {
      await api.updateExtractedData(documentId, data);
      
      // Refresh document data
      await selectDocument(documentId);
      
    } catch (err) {
      handleError(err, 'Failed to update data');
      throw err;
    } finally {
      setLoadingState('update', false);
    }
  }, [setLoadingState, clearError, handleError, selectDocument]);

  // Delete document
  const deleteDocument = useCallback(async (documentId) => {
    clearError();
    
    try {
      await api.deleteDocument(documentId);
      
      // Stop polling for this document
      stopPolling(documentId);
      
      // Remove from documents list
      setDocuments(prev => prev.filter(doc => doc.id !== documentId));
      
      // Clear current document if it was deleted
      if (currentDocument && currentDocument.id === documentId) {
        setCurrentDocument(null);
        setExtractedData(null);
      }
      
    } catch (err) {
      handleError(err, 'Failed to delete document');
      throw err;
    }
  }, [clearError, handleError, stopPolling, currentDocument]);

  // Batch operations
  const batchProcessDocuments = useCallback(async (documentIds) => {
    setLoadingState('process', true);
    clearError();
    
    try {
      const response = await api.batchProcessDocuments(documentIds);
      
      // Update documents status and start polling for each
      setDocuments(prev => 
        prev.map(doc => 
          documentIds.includes(doc.id)
            ? { ...doc, status: 'processing' }
            : doc
        )
      );

      // Start polling for all documents
      documentIds.forEach(id => startPolling(id));
      
      return response;
    } catch (err) {
      handleError(err, 'Failed to start batch processing');
      throw err;
    } finally {
      setLoadingState('process', false);
    }
  }, [setLoadingState, clearError, handleError, startPolling]);

  // Refresh current document
  const refreshCurrentDocument = useCallback(async () => {
    if (currentDocument) {
      await selectDocument(currentDocument.id);
    }
  }, [currentDocument, selectDocument]);

  // Check API connection
  const checkConnection = useCallback(async () => {
    try {
      const result = await api.checkConnection();
      return result;
    } catch (err) {
      return { 
        connected: false, 
        error: err.message || 'Connection check failed' 
      };
    }
  }, []);

  // Cleanup function to clear all polling intervals
  const cleanup = useCallback(() => {
    pollingIntervals.current.forEach((intervalId) => {
      clearInterval(intervalId);
    });
    pollingIntervals.current.clear();
  }, []);

  // Filter documents by status
  const getDocumentsByStatus = useCallback((status) => {
    return documents.filter(doc => doc.status === status);
  }, [documents]);

  // Get processing statistics
  const getProcessingStats = useCallback(() => {
    const total = documents.length;
    const completed = documents.filter(doc => doc.status === 'completed').length;
    const processing = documents.filter(doc => doc.status === 'processing').length;
    const failed = documents.filter(doc => doc.status === 'failed').length;
    const uploaded = documents.filter(doc => doc.status === 'uploaded').length;

    return {
      total,
      completed,
      processing,
      failed,
      uploaded,
      completionRate: total > 0 ? (completed / total) * 100 : 0
    };
  }, [documents]);

  return {
    // State
    documents,
    currentDocument,
    extractedData,
    loading,
    error,
    
    // Actions
    fetchDocuments,
    uploadDocument,
    selectDocument,
    processDocument,
    updateExtractedData,
    deleteDocument,
    batchProcessDocuments,
    refreshCurrentDocument,
    
    // Polling control
    startPolling,
    stopPolling,
    
    // Utilities
    clearError,
    checkConnection,
    cleanup,
    getDocumentsByStatus,
    getProcessingStats,
  };
};