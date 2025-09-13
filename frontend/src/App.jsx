import React, { useState, useEffect } from 'react';
import { FileText, Check, AlertCircle, RefreshCw } from 'lucide-react';
import DocumentUpload from './components/DocumentUpload.jsx';
import DocumentList from './components/DocumentList';
import ExtractedDataView from './components/ExtractedDataView';
import StatusMessage from './components/StatusMessage';
import { useDocuments } from './hooks/useDocuments.js';

const App = () => {
  const {
    documents,
    currentDocument,
    extractedData,
    loading,
    error,
    uploadDocument,
    fetchDocuments,
    selectDocument,
    updateExtractedData,
    deleteDocument,
    clearError
  } = useDocuments();

  const [editMode, setEditMode] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  useEffect(() => {
    if (error) {
      setStatus({ type: 'error', message: error });
    }
  }, [error]);

  const handleUpload = async (file, options = {}) => {
    try {
      const result = await uploadDocument(file, {
        autoProcess: true,
        ...options
      });
      
      setStatus({ 
        type: 'success', 
        message: 'File uploaded successfully! Processing started.' 
      });
      
      if (result.documentId) {
        setTimeout(() => {
          selectDocument(result.documentId);
        }, 1000);
      }
      
    } catch (err) {
      setStatus({ 
        type: 'error', 
        message: `Upload failed: ${err.message}` 
      });
    }
  };

  const handleDocumentSelect = (documentId) => {
    selectDocument(documentId);
    setEditMode(false);
  };

  const handleSaveData = async (editedData) => {
    try {
      await updateExtractedData(currentDocument.id, editedData);
      setStatus({ 
        type: 'success', 
        message: 'Data saved successfully!' 
      });
      setEditMode(false);
    } catch (err) {
      setStatus({ 
        type: 'error', 
        message: `Save failed: ${err.message}` 
      });
    }
  };

  const handleDeleteDocument = async (documentId) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await deleteDocument(documentId);
        setStatus({ 
          type: 'success', 
          message: 'Document deleted successfully!' 
        });
        
        if (currentDocument && currentDocument.id === documentId) {
          selectDocument(null);
        }
      } catch (err) {
        setStatus({ 
          type: 'error', 
          message: `Delete failed: ${err.message}` 
        });
      }
    }
  };

  const getProcessingStatusColor = (status) => {
    const colors = {
      'uploaded': 'bg-blue-100 text-blue-800',
      'processing': 'bg-yellow-100 text-yellow-800',
      'completed': 'bg-green-100 text-green-800',
      'failed': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'processing':
        return <RefreshCw className="w-3 h-3 mr-1 animate-spin" />;
      case 'completed':
        return <Check className="w-3 h-3 mr-1" />;
      case 'failed':
        return <AlertCircle className="w-3 h-3 mr-1" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Document Intelligence Platform
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Upload documents to extract structured data using AI-powered processing
          </p>
        </div>

        {status && (
          <StatusMessage
            type={status.type}
            message={status.message}
            onClose={() => {
              setStatus(null);
              clearError();
            }}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6">
            <DocumentUpload 
              onUpload={handleUpload}
              uploading={loading.upload}
            />
            
            <DocumentList
              documents={documents}
              onSelect={handleDocumentSelect}
              onDelete={handleDeleteDocument}
              selectedId={currentDocument?.id}
              loading={loading.list}
              getStatusColor={getProcessingStatusColor}
            />
          </div>

          <div className="lg:col-span-2">
            {currentDocument ? (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {currentDocument.filename}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getProcessingStatusColor(currentDocument.status)}`}>
                        {getStatusIcon(currentDocument.status)}
                        {currentDocument.status.charAt(0).toUpperCase() + currentDocument.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Size:</span> {(currentDocument.file_size / 1024).toFixed(1)} KB
                    </div>
                    <div>
                      <span className="font-medium">Type:</span> {currentDocument.content_type}
                    </div>
                    <div>
                      <span className="font-medium">Uploaded:</span> {new Date(currentDocument.created_at).toLocaleDateString()}
                    </div>
                    {currentDocument.processed_at && (
                      <div>
                        <span className="font-medium">Processed:</span> {new Date(currentDocument.processed_at).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  {currentDocument.extracted_text && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Extracted Text (Preview)</h4>
                      <div className="bg-gray-50 rounded p-3 text-sm text-gray-700 max-h-32 overflow-y-auto custom-scrollbar">
                        {currentDocument.extracted_text}
                      </div>
                    </div>
                  )}
                </div>

                <ExtractedDataView
                  data={extractedData}
                  onEdit={() => setEditMode(!editMode)}
                  onSave={handleSaveData}
                  editMode={editMode}
                  loading={loading.update}
                />
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Select a Document
                </h3>
                <p className="text-gray-500">
                  Choose a document from the list to view its extracted data and details.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500">
            Document Intelligence Platform
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;