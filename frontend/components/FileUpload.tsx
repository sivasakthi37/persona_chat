'use client';

import { useState, useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

export default function FileUpload({ onFileSelect, selectedFile }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.txt')) {
      onFileSelect(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
        isDragging
          ? 'border-wa-teal bg-wa-teal/10'
          : selectedFile
          ? 'border-wa-green bg-wa-green/10'
          : 'border-wa-muted hover:border-wa-teal'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt"
        onChange={handleFileInput}
        className="hidden"
      />
      {selectedFile ? (
        <div className="space-y-2">
          <div className="text-4xl">✅</div>
          <p className="text-wa-text font-medium">{selectedFile.name}</p>
          <p className="text-sm text-wa-muted">
            {(selectedFile.size / 1024).toFixed(2)} KB
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-4xl">📁</div>
          <p className="text-wa-text font-medium">
            Drop your WhatsApp chat export here
          </p>
          <p className="text-sm text-wa-muted">or click to browse (.txt files only)</p>
        </div>
      )}
    </div>
  );
}
