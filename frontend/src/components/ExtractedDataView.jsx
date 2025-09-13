import React, { useState, useEffect } from 'react';
import { Edit3, Save, RefreshCw, AlertCircle, Eye, TrendingUp, Award, Calendar } from 'lucide-react';

const ExtractedDataView = ({ data, onEdit, onSave, editMode, loading }) => {
  const [editedData, setEditedData] = useState({});

  useEffect(() => {
    if (data && data.extracted_fields) {
      const values = {};
      Object.keys(data.extracted_fields).forEach(key => {
        values[key] = data.extracted_fields[key]?.field_value || '';
      });
      setEditedData(values);
    }
  }, [data]);

  const handleSave = async () => {
    await onSave(editedData);
  };

  const handleCancel = () => {
    onEdit();
    // Reset to original values
    if (data && data.extracted_fields) {
      const values = {};
      Object.keys(data.extracted_fields).forEach(key => {
        values[key] = data.extracted_fields[key]?.field_value || '';
      });
      setEditedData(values);
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-50 border-green-200';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getConfidenceLabel = (confidence) => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    return 'Low';
  };

  const formatFieldName = (fieldName) => {
    return fieldName
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  const getFieldIcon = (fieldName, dataType) => {
    const name = fieldName.toLowerCase();
    if (name.includes('date')) return <Calendar className="h-4 w-4" />;
    if (name.includes('amount') || name.includes('total') || dataType === 'currency') return <TrendingUp className="h-4 w-4" />;
    if (name.includes('number') || name.includes('id')) return <Award className="h-4 w-4" />;
    return <Eye className="h-4 w-4" />;
  };

  const calculateOverallStats = () => {
    if (!data || !data.extracted_fields) return null;
    
    const fields = Object.values(data.extracted_fields);
    const totalFields = fields.length;
    const highConfidenceFields = fields.filter(f => f.confidence >= 0.8).length;
    const validatedFields = fields.filter(f => f.is_validated).length;
    
    return {
      totalFields,
      highConfidenceFields,
      validatedFields,
      avgConfidence: fields.reduce((sum, f) => sum + f.confidence, 0) / totalFields
    };
  };

  if (!data || !data.extracted_fields) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Extracted Data</h3>
        <p className="text-gray-500">
          Document processing is not complete yet or no data was extracted.
        </p>
      </div>
    );
  }

  const fields = data.extracted_fields;
  const hasFields = Object.keys(fields).length > 0;
  const stats = calculateOverallStats();

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Extracted Data</h3>
          <div className="flex items-center space-x-2">
            {!editMode ? (
              <button
                onClick={onEdit}
                disabled={!hasFields}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </button>
            ) : (
              <div className="flex space-x-2">
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  disabled={loading}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        {stats && (
          <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{stats.totalFields}</div>
              <div className="text-gray-500">Fields</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                {Math.round(stats.avgConfidence * 100)}%
              </div>
              <div className="text-gray-500">Avg Confidence</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-purple-600">
                {data.document_type ? data.document_type.charAt(0).toUpperCase() + data.document_type.slice(1) : 'Unknown'}
              </div>
              <div className="text-gray-500">Document Type</div>
            </div>
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-6">
        {!hasFields ? (
          <div className="text-center py-8">
            <AlertCircle className="h-8 w-8 text-gray-400 mx-auto mb-3" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Fields Extracted</h4>
            <p className="text-gray-500">
              The AI was unable to extract structured data from this document.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Fields Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(fields).map(([key, field]) => {
                const fieldName = formatFieldName(key);
                const confidence = field?.confidence || 0;
                const hasErrors = field?.validation_errors && field.validation_errors.length > 0;
                
                return (
                  <div key={key} className="space-y-2">
                    {/* Field Label with Icon */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="text-gray-400">
                          {getFieldIcon(key, field?.data_type)}
                        </div>
                        <label className="block text-sm font-medium text-gray-700">
                          {fieldName}
                        </label>
                      </div>
                      
                      {!editMode && (
                        <div className="flex items-center space-x-2">
                          {field?.is_validated && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                              Validated
                            </span>
                          )}
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getConfidenceColor(confidence)}`}>
                            {getConfidenceLabel(confidence)} ({Math.round(confidence * 100)}%)
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Field Input/Display */}
                    {editMode ? (
                      <div className="space-y-1">
                        <input
                          type="text"
                          value={editedData[key] || ''}
                          onChange={(e) => setEditedData(prev => ({ ...prev, [key]: e.target.value }))}
                          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm ${
                            hasErrors ? 'border-red-300' : 'border-gray-300'
                          }`}
                          placeholder={`Enter ${fieldName.toLowerCase()}`}
                        />
                        
                        {/* Data Type Indicator */}
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Type: {field?.data_type || 'text'}</span>
                          <span>Confidence: {Math.round(confidence * 100)}%</span>
                        </div>
                      </div>
                    ) : (
                      <div className={`px-3 py-2 rounded-md text-sm min-h-[40px] flex items-center ${
                        confidence >= 0.8 ? 'bg-green-50 border border-green-200' :
                        confidence >= 0.6 ? 'bg-yellow-50 border border-yellow-200' :
                        'bg-red-50 border border-red-200'
                      }`}>
                        <span className="text-gray-900 font-medium">
                          {field?.field_value || 'N/A'}
                        </span>
                      </div>
                    )}
                    
                    {/* Validation Errors */}
                    {hasErrors && (
                      <div className="text-xs text-red-600 space-y-1">
                        {field.validation_errors.map((error, index) => (
                          <div key={index} className="flex items-center space-x-1">
                            <AlertCircle className="h-3 w-3" />
                            <span>{error}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Validation Summary */}
            {Object.values(fields).some(f => f.validation_errors && f.validation_errors.length > 0) && (
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <h4 className="text-sm font-medium text-yellow-800">Validation Issues Found</h4>
                </div>
                <p className="text-sm text-yellow-700">
                  Some extracted fields have validation errors. Please review and correct them in edit mode.
                </p>
              </div>
            )}

            {/* Processing Info */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    {Object.keys(fields).length}
                  </div>
                  <div className="text-gray-500">Fields Extracted</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">
                    {Object.values(fields).filter(f => f.confidence >= 0.8).length}
                  </div>
                  <div className="text-gray-500">High Confidence</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600">
                    {Object.values(fields).filter(f => f.is_validated).length}
                  </div>
                  <div className="text-gray-500">Validated</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-orange-600">
                    {Object.values(fields).filter(f => f.validation_errors && f.validation_errors.length > 0).length}
                  </div>
                  <div className="text-gray-500">Errors</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExtractedDataView;