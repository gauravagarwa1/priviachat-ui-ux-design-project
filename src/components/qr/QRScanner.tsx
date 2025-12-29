import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
}

export const QRScanner = ({ isOpen, onClose, onScan }: QRScannerProps) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && containerRef.current) {
      startScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const startScanner = async () => {
    setError(null);
    setIsScanning(true);

    try {
      scannerRef.current = new Html5Qrcode("qr-reader");
      
      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          console.log("QR code scanned:", decodedText);
          onScan(decodedText);
          stopScanner();
          onClose();
        },
        (errorMessage) => {
          // Ignore scanning errors (no QR found yet)
        }
      );
    } catch (err) {
      console.error("Scanner error:", err);
      setError("Camera access denied or not available. Please enable camera permissions.");
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
    setIsScanning(false);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-lg"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <h2 className="text-lg font-semibold">Scan QR Code</h2>
          <Button variant="ghost" size="icon" onClick={() => { stopScanner(); onClose(); }}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Scanner */}
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          {error ? (
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                <Camera className="w-10 h-10 text-destructive" />
              </div>
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={startScanner}>Try Again</Button>
            </div>
          ) : (
            <div className="w-full max-w-sm">
              <div 
                id="qr-reader" 
                ref={containerRef}
                className={cn(
                  "rounded-2xl overflow-hidden bg-card shadow-neumorphic",
                  !isScanning && "flex items-center justify-center min-h-[300px]"
                )}
              >
                {!isScanning && (
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                )}
              </div>
              <p className="text-center text-sm text-muted-foreground mt-4">
                Position the QR code within the frame to scan
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
