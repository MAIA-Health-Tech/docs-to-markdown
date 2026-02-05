import { useState, useCallback, useRef } from 'react';
import { Upload, FileText, Copy, Check, AlertCircle, FileIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { convertFileToMarkdown } from '../utils/file-converters';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export default function FileConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [markdown, setMarkdown] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = useCallback(async (uploadedFile: File) => {
    setFile(uploadedFile);
    setError(null);
    setIsLoading(true);
    setMarkdown('');

    try {
      const result = await convertFileToMarkdown(uploadedFile);
      setMarkdown(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido al procesar el archivo');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);

      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        handleFileUpload(droppedFile);
      }
    },
    [handleFileUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        handleFileUpload(selectedFile);
      }
    },
    [handleFileUpload]
  );

  const handleCopy = useCallback(async () => {
    if (!markdown) return;

    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Error al copiar al portapapeles');
    }
  }, [markdown]);

  const handleZoneClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Conversor de Documentos a Markdown
          </h1>
          <p className="text-gray-600">
            Arrastra un archivo .docx o .pdf para convertirlo a Markdown
          </p>
        </header>

        {!file && (
          <div
            onClick={handleZoneClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={cn(
              'border-4 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-200',
              isDragOver
                ? 'border-blue-500 bg-blue-50 scale-[1.02]'
                : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,.pdf"
              onChange={handleInputChange}
              className="hidden"
            />
            <Upload
              className={cn(
                'w-16 h-16 mx-auto mb-4 transition-colors',
                isDragOver ? 'text-blue-500' : 'text-gray-400'
              )}
            />
            <p className="text-xl font-medium text-gray-700 mb-2">
              Arrastra tu archivo aquí
            </p>
            <p className="text-gray-500">
              o haz clic para seleccionar un archivo
            </p>
            <p className="text-sm text-gray-400 mt-4">
              Formatos soportados: .docx, .pdf
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {file && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Panel izquierdo - Archivo original */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h2 className="font-semibold text-gray-700 flex items-center gap-2">
                  <FileIcon className="w-5 h-5" />
                  Archivo Original
                </h2>
                <button
                  onClick={() => {
                    setFile(null);
                    setMarkdown('');
                    setError(null);
                  }}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Cambiar archivo
                </button>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>

                {isLoading && (
                  <div className="mt-6 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Procesando...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Panel derecho - Markdown generado */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h2 className="font-semibold text-gray-700 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Markdown Generado
                </h2>
                {markdown && (
                  <button
                    onClick={handleCopy}
                    className={cn(
                      'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                      copied
                        ? 'bg-green-100 text-green-700'
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    )}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copiar
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="p-4">
                <textarea
                  value={markdown}
                  onChange={(e) => setMarkdown(e.target.value)}
                  placeholder={isLoading ? 'Procesando archivo...' : 'El markdown aparecerá aquí...'}
                  className="w-full h-96 p-4 font-mono text-sm bg-gray-50 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  readOnly={isLoading}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
