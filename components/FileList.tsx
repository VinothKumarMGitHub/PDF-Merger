
import React from 'react';
import { PdfFileIcon, DeleteIcon, ArrowUpIcon, ArrowDownIcon } from './icons';

interface FileListProps {
  files: File[];
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  disabled: boolean;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const FileListItem: React.FC<{
  file: File;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  disabled: boolean;
}> = ({ file, index, isFirst, isLast, onRemove, onMoveUp, onMoveDown, disabled }) => {
  const disabledClasses = disabled ? 'opacity-60 pointer-events-none' : '';

  return (
    <li className={`flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm transition-all duration-300 ${disabledClasses}`}>
      <div className="flex items-center min-w-0">
        <PdfFileIcon className="h-8 w-8 text-red-500 flex-shrink-0" />
        <div className="ml-3 min-w-0">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate" title={file.name}>
            {file.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{formatFileSize(file.size)}</p>
        </div>
      </div>
      <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
        <button
          onClick={() => onMoveUp(index)}
          disabled={isFirst || disabled}
          className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:text-slate-300 disabled:hover:bg-transparent dark:hover:bg-slate-700 dark:disabled:text-slate-600 dark:hover:text-slate-100 transition-colors"
          aria-label="Move up"
        >
          <ArrowUpIcon className="h-5 w-5" />
        </button>
        <button
          onClick={() => onMoveDown(index)}
          disabled={isLast || disabled}
          className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:text-slate-300 disabled:hover:bg-transparent dark:hover:bg-slate-700 dark:disabled:text-slate-600 dark:hover:text-slate-100 transition-colors"
          aria-label="Move down"
        >
          <ArrowDownIcon className="h-5 w-5" />
        </button>
        <button
          onClick={() => onRemove(index)}
          disabled={disabled}
          className="p-1.5 rounded-full text-red-500 hover:bg-red-100 hover:text-red-700 disabled:text-red-300 disabled:hover:bg-transparent dark:hover:bg-red-900/50 dark:disabled:text-red-800 dark:hover:text-red-400 transition-colors"
          aria-label="Remove file"
        >
          <DeleteIcon className="h-5 w-5" />
        </button>
      </div>
    </li>
  );
};

export const FileList: React.FC<FileListProps> = ({ files, onRemove, onMoveUp, onMoveDown, disabled }) => {
  if (files.length === 0) {
    return null;
  }

  return (
    <div className="w-full mt-8">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">Files to Merge ({files.length})</h2>
      <ul className="space-y-3">
        {files.map((file, index) => (
          <FileListItem
            key={`${file.name}-${file.lastModified}`}
            file={file}
            index={index}
            isFirst={index === 0}
            isLast={index === files.length - 1}
            onRemove={onRemove}
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            disabled={disabled}
          />
        ))}
      </ul>
    </div>
  );
};
