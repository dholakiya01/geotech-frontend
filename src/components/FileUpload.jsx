import React, { useState, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';

const FileUpload = ({
  allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'],
  maxSize = 5 * 1024 * 1024, // 5MB
  multiple = false,
  onUpload,
}) => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    validateAndSetFiles(droppedFiles);
  }, []);

  const handleFileChange = useCallback((e) => {
    const selectedFiles = Array.from(e.target.files);
    validateAndSetFiles(selectedFiles);
  }, []);

  const validateAndSetFiles = (fileList) => {
    setError(null);
    
    // Check if multiple files are selected when not allowed
    if (!multiple && fileList.length > 1) {
      setError('Multiple files not allowed');
      return;
    }

    const validFiles = [];
    const invalidFiles = [];

    fileList.forEach(file => {
      // Check file type
      if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        invalidFiles.push({ file, error: 'Invalid file type' });
        return;
      }

      // Check file size
      if (file.size > maxSize) {
        invalidFiles.push({ 
          file, 
          error: `File too large (max ${maxSize / 1024 / 1024}MB)`
        });
        return;
      }

      validFiles.push(file);
    });

    if (invalidFiles.length > 0) {
      setError(
        `${invalidFiles.length} file(s) rejected: ` +
        invalidFiles.map(f => `${f.file.name} (${f.error})`).join(', ')
      );
    }

    if (validFiles.length > 0) {
      setFiles(multiple ? [...files, ...validFiles] : [validFiles[0]]);
    }
  };

  const handleUpload = useCallback(async () => {
    if (files.length === 0) {
      setError('No files selected');
      return;
    }

    try {
      setUploadProgress(0);
      
      // Simulate upload progress (replace with actual upload logic)
      const uploadInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = prev + 10;
          if (newProgress >= 100) {
            clearInterval(uploadInterval);
            return 100;
          }
          return newProgress;
        });
      }, 300);

      // Call the provided upload handler with the files
      if (onUpload) {
        await onUpload(files);
      }

      // Reset after successful upload
      setFiles([]);
      setError(null);
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
    } finally {
      setUploadProgress(null);
    }
  }, [files, onUpload]);

  const removeFile = useCallback((index) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  }, []);

  const triggerFileInput = useCallback(() => {
    fileInputRef.current.click();
  }, []);

  return (
    <div className="file-upload-container">
      <div
        className={`drop-zone ${isDragging ? 'dragging' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={triggerFileInput}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={allowedTypes.join(',')}
          multiple={multiple}
          style={{ display: 'none' }}
        />
        <p>
          {isDragging 
            ? 'Drop files here' 
            : 'Drag & drop files here or click to browse'}
        </p>
      </div>

      {files.length > 0 && (
        <div className="file-list">
          <h4>Selected Files:</h4>
          <ul>
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`}>
                <span>{file.name}</span>
                <span>{(file.size / 1024).toFixed(2)} KB</span>
                <button onClick={() => removeFile(index)}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {uploadProgress !== null && (
        <div className="progress-bar">
          <div 
            className="progress" 
            style={{ width: `${uploadProgress}%` }}
          ></div>
          <span>{uploadProgress}%</span>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {files.length > 0 && uploadProgress === null && (
        <button 
          className="upload-button" 
          onClick={handleUpload}
          disabled={uploadProgress !== null}
        >
          Upload Files
        </button>
      )}

      <style jsx>{`
        .file-upload-container {
          max-width: 600px;
          margin: 0 auto;
          font-family: Arial, sans-serif;
        }
        
        .drop-zone {
          border: 2px dashed #ccc;
          border-radius: 5px;
          padding: 30px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .drop-zone:hover, .drop-zone.dragging {
          border-color: #4CAF50;
          background-color: #f8f8f8;
        }
        
        .file-list {
          margin-top: 20px;
        }
        
        .file-list ul {
          list-style: none;
          padding: 0;
        }
        
        .file-list li {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px;
          border-bottom: 1px solid #eee;
        }
        
        .progress-bar {
          margin-top: 20px;
          height: 20px;
          background-color: #f0f0f0;
          border-radius: 4px;
          position: relative;
        }
        
        .progress {
          height: 100%;
          background-color: #4CAF50;
          border-radius: 4px;
          transition: width 0.3s;
        }
        
        .progress-bar span {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          color: #333;
          font-size: 12px;
        }
        
        .error-message {
          color: #f44336;
          margin-top: 10px;
        }
        
        .upload-button {
          margin-top: 15px;
          padding: 10px 20px;
          background-color: #4CAF50;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 16px;
        }
        
        .upload-button:hover {
          background-color: #45a049;
        }
        
        .upload-button:disabled {
          background-color: #cccccc;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

FileUpload.propTypes = {
  allowedTypes: PropTypes.arrayOf(PropTypes.string),
  maxSize: PropTypes.number,
  multiple: PropTypes.bool,
  onUpload: PropTypes.func.isRequired,
};

export default FileUpload;