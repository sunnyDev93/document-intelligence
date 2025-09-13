import React from 'react';
import { FileText, Trash2, RefreshCw, Check, AlertCircle, Clock, FileIcon } from 'lucide-react';

const DocumentList = ({ 
  documents, 
  onSelect, 
  onDelete, 
  selectedId, 
  loading
}) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'processing':
        return <RefreshCw className="h-4 w-4 animate-spin text-yellow-600" />;
      case 'completed':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'uploaded':
        return <Clock className="h-4 w-4 text-blue-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-400" />;
    }
  };

  const getFileTypeIcon = (contentType) => {
    if (contentType?.includes('pdf')) {
      return <FileIcon className="h-5 w-5 text-red-500" />;
    } else if (contentType?.includes('image')) {
      return <FileIcon className="h-5 w-5 text-blue-500" />;
    }
    return <FileText className="h-5 w-5 text-gray-400" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'uploaded':
        return 'Ready to process';
      case 'processing':
        return 'Extracting data...';
      case 'completed':
        return 'Processing complete';
      case 'failed':
        return 'Processing failed';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Recent Documents</h3>
        </div>
        <div className="p-8 text-center">
          <RefreshCw className="h-8 w-8 text-gray-400 mx-auto mb-3 animate-spin" />
          <p className="text-gray-500 text-sm">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Recent Documents</h3>
          <span className="text-sm text-gray-500">
            {documents.length} document{documents.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
      
      <div className="divide-y max-h-96 overflow-y-auto custom-scrollbar">
        {documents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h4>
            <p className="text-gray-500 text-sm">
              Upload your first document to get started with AI-powered data extraction
            </p>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className={`px-6 py-4 hover:bg-gray-50 transition-colors group ${
                selectedId === doc.id ? 'bg-blue-50 border-r-4 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div 
                  className="flex items-center space-x-3 flex-1 cursor-pointer min-w-0"
                  onClick={() => onSelect(doc.id)}
                >
                  <div className="flex-shrink-0">
                    {getFileTypeIcon(doc.content_type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {doc.filename}
                      </p>
                      {selectedId === doc.id && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          Selected
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{formatFileSize(doc.file_size)}</span>
                      <span>{formatDate(doc.created_at)}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 mt-2">
                      {getStatusIcon(doc.status)}
                      <span className={`text-xs font-medium ${
                        doc.status === 'completed' ? 'text-green-700' :
                        doc.status === 'processing' ? 'text-yellow-700' :
                        doc.status === 'failed' ? 'text-red-700' :
                        'text-blue-700'
                      }`}>
                        {getStatusMessage(doc.status)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(doc.id);
                    }}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors rounded"
                    title="Delete document"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {doc.status === 'processing' && (
                <div className="mt-3">
                  <div className="w-full bg-yellow-200 rounded-full h-1">
                    <div className="bg-yellow-500 h-1 rounded-full animate-pulse" style={{width: '60%'}} />
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {documents.length > 0 && (
        <div className="px-6 py-3 bg-gray-50 border-t text-xs text-gray-500">
          <div className="flex justify-between">
            <span>
              {documents.filter(doc => doc.status === 'completed').length} completed
            </span>
            <span>
              {documents.filter(doc => doc.status === 'processing').length} processing
            </span>
            <span>
              {documents.filter(doc => doc.status === 'failed').length} failed
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentList;