import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Eye, X, File, FileImage, FileVideo, FileAudio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface FileData {
  name: string;
  size: number;
  type: string;
  url: string;
}

interface FileAttachmentProps {
  file: FileData;
  isSent?: boolean;
  onDownload?: () => void;
}

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) return FileImage;
  if (type.startsWith('video/')) return FileVideo;
  if (type.startsWith('audio/')) return FileAudio;
  if (type.includes('pdf')) return FileText;
  return File;
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const FileAttachment = ({ file, isSent, onDownload }: FileAttachmentProps) => {
  const [showPreview, setShowPreview] = useState(false);
  const FileIcon = getFileIcon(file.type);
  const isPreviewable = file.type.startsWith('image/') || file.type.includes('pdf');

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onDownload?.();
  };

  return (
    <>
      <div className={cn(
        "flex items-center gap-3 p-3 rounded-xl",
        isSent ? "bg-primary/10" : "bg-muted/50"
      )}>
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          isSent ? "bg-primary/20" : "bg-muted"
        )}>
          <FileIcon className="w-5 h-5 text-primary" />
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{file.name}</p>
          <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
        </div>

        <div className="flex gap-1">
          {isPreviewable && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowPreview(true)}
              className="text-muted-foreground hover:text-primary"
            >
              <Eye className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleDownload}
            className="text-muted-foreground hover:text-primary"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/90 flex items-center justify-center p-4"
          onClick={() => setShowPreview(false)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="relative max-w-4xl max-h-[90vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowPreview(false)}
              className="absolute -top-12 right-0 text-foreground"
            >
              <X className="w-6 h-6" />
            </Button>

            {file.type.startsWith('image/') && (
              <img
                src={file.url}
                alt={file.name}
                className="w-full h-full object-contain rounded-lg"
              />
            )}

            {file.type.includes('pdf') && (
              <iframe
                src={file.url}
                title={file.name}
                className="w-full h-[80vh] rounded-lg bg-white"
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </>
  );
};
