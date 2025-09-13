import React, { useState, useRef } from 'react';
import { Upload, RefreshCw, FileText, AlertCircle } from 'lucide-react';

const DocumentUpload = ({ onUpload, uploading, uploadProgress = 0 }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const SUPPORTED_TYPES = {
    'application/pdf': '.pdf',
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/gif': '.gif',
    'image/bmp': '.bmp',
    'image/tiff': '.tiff'
  };

  const MAX_FILE_SIZE = 16 * 1024 * 1024;

  const validateFile = (file) => {
    setError(null);

    if (!file) {
      setError('No file selected');
      return false;
    }

    if (!SUPPORTED_TYPES[file.type]) {
      setError(`Unsupported file type. Please upload: ${Object.values(SUPPORTED_TYPES).join(', ')}`);
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(`File size too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
      return false;
    }

    if (file.size === 0) {
      setError('File is empty');
      return false;
    }

    return true;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (uploading) return;
    
    const files = e.dataTransfer.files;
    if (files?.[0]) {
      handleFileUpload(files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (uploading) return;
    
    const files = e.target.files;
    if (files?.[0]) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = (file) => {
    if (validateFile(file)) {
      onUpload(file);
    }
  };

  const openFileDialog = () => {
    if (!uploading) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="w-full">
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          dragActive 
            ? 'border-blue-500 bg-blue-50 scale-105' 
            : 'border-gray-300 hover:border-gray-400'
        } ${uploading ? 'pointer-events-none opacity-75' : 'cursor-pointer hover:bg-gray-50'} ${
          error ? 'border-red-300 bg-red-50' : ''
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleChange}
          accept=".pdf,.png,.jpg,.jpeg,.gif,.bmp,.tiff"
          disabled={uploading}
        />
        
        <div className="space-y-4">
          {/* Icon */}
          <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${
            error ? 'bg-red-100' : 'bg-blue-100'
          }`}>
            {uploading ? (
              <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
            ) : error ? (
              <AlertCircle className="h-8 w-8 text-red-600" />
            ) : (
              <Upload className="h-8 w-8 text-blue-600" />
            )}
          </div>
          
          {/* Main Message */}
          <div>
            <p className={`text-lg font-medium ${error ? 'text-red-900' : 'text-gray-900'}`}>
              {uploading ? 'Uploading...' : error ? 'Upload Error' : 'Upload a document'}
            </p>
            <p className={`text-sm ${error ? 'text-red-600' : 'text-gray-500'}`}>
              {error || 'Drag and drop or click to select (PDF, PNG, JPG, etc.)'}
            </p>
          </div>

          {/* Progress Bar */}
          {uploading && uploadProgress > 0 && (
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${Math.min(uploadProgress, 100)}%` }}
              />
            </div>
          )}

          {/* Upload Progress Text */}
          {uploading && (
            <p className="text-sm text-blue-600 font-medium">
              {uploadProgress > 0 ? `${uploadProgress}% uploaded` : 'Preparing upload...'}
            </p>
          )}

          {/* File Info */}
          {!uploading && !error && (
            <div className="text-xs text-gray-400 space-y-1">
              <p>Maximum file size: 16MB</p>
              <p>Supported formats: PDF, PNG, JPG, GIF, BMP, TIFF</p>
            </div>
          )}

          {/* Retry Button for Errors */}
          {error && !uploading && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setError(null);
              }}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Try again
            </button>
          )}
        </div>
      </div>

      {/* File Type Guide */}
      {!uploading && !error && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-2 flex items-center">
            <FileText className="h-4 w-4 mr-2" />
            Supported Document Types
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs text-blue-700">
            <div>• PDF documents</div>
            <div>• Invoice scans</div>
            <div>• Receipt images</div>
            <div>• Contract files</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUpload;