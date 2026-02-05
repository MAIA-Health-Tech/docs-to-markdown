import { useState, useCallback, useRef } from 'react';
import { Upload, FileText, Copy, Check, AlertCircle, FileIcon, Sparkles } from 'lucide-react';
import { Button } from '@heroui/button';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { addToast } from '@heroui/toast';
import { motion, AnimatePresence } from 'framer-motion';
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
      addToast({
        title: "Conversión exitosa",
        description: `${uploadedFile.name} convertido a Markdown`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido al procesar el archivo';
      setError(errorMessage);
      addToast({
        title: "Error",
        description: errorMessage,
        color: "danger",
      });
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
      addToast({
        title: "Copiado",
        description: "Markdown copiado al portapapeles",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Error al copiar al portapapeles');
    }
  }, [markdown]);

  const handleZoneClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setFile(null);
    setMarkdown('');
    setError(null);
  };

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-2xl animate-pulse-glow">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-title font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Docs to Markdown
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
            Convierte documentos Word y PDF a Markdown con reemplazo inteligente de placeholders
          </p>
        </motion.header>

        <AnimatePresence mode="wait">
          {!file ? (
            /* Drop Zone */
            <motion.div
              key="dropzone"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <Card
                isPressable
                onPress={handleZoneClick}
                className={cn(
                  'w-full max-w-2xl mx-auto border-3 border-dashed transition-all duration-300',
                  isDragOver
                    ? 'border-primary bg-primary/5 scale-[1.02] shadow-xl shadow-primary/20'
                    : 'border-gray-300 dark:border-gray-700 hover:border-primary/50 hover:shadow-lg'
                )}
              >
                <CardBody
                  className="py-16 px-8"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".docx,.pdf"
                    onChange={handleInputChange}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center text-center">
                    <motion.div
                      animate={isDragOver ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                      className={cn(
                        'p-6 rounded-3xl mb-6 transition-colors',
                        isDragOver ? 'bg-primary/20' : 'bg-gray-100 dark:bg-gray-800'
                      )}
                    >
                      <Upload
                        className={cn(
                          'w-12 h-12 transition-colors',
                          isDragOver ? 'text-primary' : 'text-gray-400'
                        )}
                      />
                    </motion.div>
                    <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                      Arrastra tu archivo aquí
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-4">
                      o haz clic para seleccionar
                    </p>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full font-medium">
                        .docx
                      </span>
                      <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full font-medium">
                        .pdf
                      </span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          ) : (
            /* Results View */
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Original File Card */}
              <Card className="shadow-lg border border-gray-200/50 dark:border-gray-800">
                <CardHeader className="flex justify-between items-center px-6 py-4 bg-gray-50/50 dark:bg-gray-900/50">
                  <div className="flex items-center gap-2">
                    <FileIcon className="w-5 h-5 text-primary" />
                    <h2 className="font-semibold text-gray-700 dark:text-gray-300">
                      Archivo Original
                    </h2>
                  </div>
                  <Button
                    size="sm"
                    variant="light"
                    color="danger"
                    onPress={handleReset}
                  >
                    Cambiar archivo
                  </Button>
                </CardHeader>
                <CardBody className="p-6">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl">
                    <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center">
                      <FileText className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">
                        {file.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>

                  {isLoading && (
                    <div className="mt-6 flex items-center justify-center">
                      <div className="relative">
                        <div className="animate-spin rounded-full h-10 w-10 border-3 border-primary/20 border-t-primary"></div>
                        <Sparkles className="absolute inset-0 m-auto w-4 h-4 text-primary animate-pulse" />
                      </div>
                      <span className="ml-4 text-gray-600 dark:text-gray-400 font-medium">
                        Procesando con IA...
                      </span>
                    </div>
                  )}

                  {error && (
                    <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                      <p className="text-red-700 dark:text-red-400">{error}</p>
                    </div>
                  )}
                </CardBody>
              </Card>

              {/* Markdown Output Card */}
              <Card className="shadow-lg border border-gray-200/50 dark:border-gray-800">
                <CardHeader className="flex justify-between items-center px-6 py-4 bg-gray-50/50 dark:bg-gray-900/50">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-secondary" />
                    <h2 className="font-semibold text-gray-700 dark:text-gray-300">
                      Markdown Generado
                    </h2>
                  </div>
                  {markdown && (
                    <Button
                      size="sm"
                      color={copied ? 'success' : 'primary'}
                      variant="flat"
                      startContent={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      onPress={handleCopy}
                    >
                      {copied ? 'Copiado' : 'Copiar'}
                    </Button>
                  )}
                </CardHeader>
                <CardBody className="p-4">
                  <textarea
                    value={markdown}
                    onChange={(e) => setMarkdown(e.target.value)}
                    placeholder={isLoading ? 'Procesando archivo...' : 'El markdown aparecerá aquí...'}
                    className="w-full h-96 p-4 font-mono text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    readOnly={isLoading}
                  />
                </CardBody>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400"
        >
          <p>
            Desarrollado por{' '}
            <span className="font-semibold text-primary">MAIA Health Tech</span>
          </p>
        </motion.footer>
      </div>
    </div>
  );
}
