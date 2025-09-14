
import React, { useState, useCallback, useEffect } from 'react';
import { AppStatus } from './types';
import { mergePdfs } from './services/pdfService';
import { FileUpload } from './components/FileUpload';
import { FileList } from './components/FileList';
import { CheckCircleIcon, ExclamationTriangleIcon } from './components/icons';

const App: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mergedFileUrl, setMergedFileUrl] = useState<string | null>(null);

  const isProcessing = status === AppStatus.MERGING;

  const handleFilesSelected = useCallback((selectedFiles: File[]) => {
    setFiles(prevFiles => {
        const newFiles = selectedFiles.filter(
            sf => !prevFiles.some(pf => pf.name === sf.name && pf.size === sf.size)
        );
        return [...prevFiles, ...newFiles];
    });
    setStatus(AppStatus.IDLE);
    setErrorMessage(null);
  }, []);

  const handleRemoveFile = useCallback((indexToRemove: number) => {
    setFiles(prevFiles => prevFiles.filter((_, index) => index !== indexToRemove));
  }, []);

  const handleMove = useCallback((index: number, direction: 'up' | 'down') => {
    setFiles(prevFiles => {
      const newFiles = [...prevFiles];
      const item = newFiles[index];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;

      if (swapIndex < 0 || swapIndex >= newFiles.length) {
        return newFiles;
      }

      newFiles[index] = newFiles[swapIndex];
      newFiles[swapIndex] = item;
      return newFiles;
    });
  }, []);

  const handleMerge = async () => {
    if (files.length < 2) {
      setErrorMessage('Please select at least two PDF files to merge.');
      setStatus(AppStatus.ERROR);
      return;
    }

    setStatus(AppStatus.MERGING);
    setErrorMessage(null);

    try {
      const mergedBlob = await mergePdfs(files);
      const url = URL.createObjectURL(mergedBlob);
      setMergedFileUrl(url);
      setStatus(AppStatus.SUCCESS);

      // Auto-download
      const a = document.createElement('a');
      a.href = url;
      a.download = 'merged.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred.';
      setErrorMessage(message);
      setStatus(AppStatus.ERROR);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setStatus(AppStatus.IDLE);
    setErrorMessage(null);
    if (mergedFileUrl) {
      URL.revokeObjectURL(mergedFileUrl);
      setMergedFileUrl(null);
    }
  };
  
  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (mergedFileUrl) {
        URL.revokeObjectURL(mergedFileUrl);
      }
    };
  }, [mergedFileUrl]);
  

  const getButtonText = () => {
    if (status === AppStatus.MERGING) return 'Merging...';
    if (status === AppStatus.SUCCESS) return 'Merge More Files';
    return `Merge ${files.length} Files`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-2xl mx-auto">
        <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-6 sm:p-8">
          <header className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100">PDF Merger Pro</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">Combine your PDFs into one, in the order you want.</p>
          </header>

          {status !== AppStatus.SUCCESS && <FileUpload onFilesSelected={handleFilesSelected} disabled={isProcessing} />}

          {status === AppStatus.ERROR && errorMessage && (
            <div className="mt-6 flex items-center p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-500/30 rounded-lg">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-500 dark:text-red-400 mr-3 flex-shrink-0" />
              <p className="text-sm text-red-700 dark:text-red-300">{errorMessage}</p>
            </div>
          )}

          {status === AppStatus.SUCCESS && (
            <div className="mt-6 text-center p-6 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-500/30 rounded-lg">
                <CheckCircleIcon className="h-12 w-12 text-green-500 dark:text-green-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-green-800 dark:text-green-200">Merge Successful!</h2>
                <p className="mt-2 text-sm text-green-700 dark:text-green-300">Your download has started automatically. If it didn't, you can <a href={mergedFileUrl ?? '#'} download="merged.pdf" className="font-semibold underline hover:text-green-800 dark:hover:text-green-100">click here to download</a>.</p>
            </div>
          )}

          <FileList 
            files={files} 
            onRemove={handleRemoveFile} 
            onMoveUp={(index) => handleMove(index, 'up')}
            onMoveDown={(index) => handleMove(index, 'down')}
            disabled={isProcessing}
          />
          
          {files.length > 0 || status === AppStatus.SUCCESS ? (
            <div className="mt-8 flex justify-center">
              <button
                onClick={status === AppStatus.SUCCESS ? handleReset : handleMerge}
                disabled={isProcessing || (files.length < 2 && status !== AppStatus.SUCCESS)}
                className="w-full sm:w-auto flex items-center justify-center px-8 py-3 text-base font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:dark:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 transition-all duration-300"
              >
                {isProcessing && (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {getButtonText()}
              </button>
            </div>
          ) : null}
        </div>
        <footer className="text-center mt-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                A simple tool by a world-class frontend engineer.
            </p>
        </footer>
      </main>
    </div>
  );
};

export default App;
