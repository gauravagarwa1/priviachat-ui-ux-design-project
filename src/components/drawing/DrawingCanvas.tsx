import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas as FabricCanvas, PencilBrush } from 'fabric';
import { X, Undo2, Redo2, Send, Eraser, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface DrawingCanvasProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (imageData: string) => void;
  backgroundImage?: string;
}

const colors = [
  '#000000', '#FFFFFF', '#EF4444', '#F97316', '#F59E0B',
  '#22C55E', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899',
];

export const DrawingCanvas = ({ isOpen, onClose, onSend, backgroundImage }: DrawingCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const [selectedColor, setSelectedColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const saveToHistory = useCallback(() => {
    if (!fabricRef.current) return;
    const json = JSON.stringify(fabricRef.current.toJSON());
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      return [...newHistory, json];
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: window.innerWidth,
      height: window.innerHeight - 180,
      backgroundColor: '#FFFFFF',
      isDrawingMode: true,
    });

    const brush = new PencilBrush(canvas);
    brush.color = selectedColor;
    brush.width = brushSize;
    canvas.freeDrawingBrush = brush;

    canvas.on('path:created', () => {
      saveToHistory();
    });

    fabricRef.current = canvas;
    saveToHistory();

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [isOpen, backgroundImage]);

  useEffect(() => {
    if (!fabricRef.current?.freeDrawingBrush) return;
    
    const brush = fabricRef.current.freeDrawingBrush;
    brush.color = isEraser ? '#FFFFFF' : selectedColor;
    brush.width = brushSize;
  }, [selectedColor, brushSize, isEraser]);

  const handleUndo = () => {
    if (historyIndex <= 0 || !fabricRef.current) return;
    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);
    fabricRef.current.loadFromJSON(JSON.parse(history[newIndex])).then(() => {
      fabricRef.current?.renderAll();
    });
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1 || !fabricRef.current) return;
    const newIndex = historyIndex + 1;
    setHistoryIndex(newIndex);
    fabricRef.current.loadFromJSON(JSON.parse(history[newIndex])).then(() => {
      fabricRef.current?.renderAll();
    });
  };

  const handleClear = () => {
    if (!fabricRef.current) return;
    fabricRef.current.clear();
    fabricRef.current.backgroundColor = '#FFFFFF';
    fabricRef.current.renderAll();
    saveToHistory();
  };

  const handleSend = () => {
    if (!fabricRef.current) return;
    const dataUrl = fabricRef.current.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 1,
    });
    onSend(dataUrl);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
            <h2 className="font-semibold">Draw</h2>
            <Button variant="default" size="sm" onClick={handleSend}>
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
          </div>

          {/* Canvas */}
          <div className="relative overflow-hidden">
            <canvas ref={canvasRef} className="touch-none" />
          </div>

          {/* Toolbar */}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-card border-t border-border space-y-4">
            {/* Colors */}
            <div className="flex items-center justify-center gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    setSelectedColor(color);
                    setIsEraser(false);
                  }}
                  className={cn(
                    'w-8 h-8 rounded-full transition-all shadow-sm',
                    selectedColor === color && !isEraser && 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110'
                  )}
                  style={{ backgroundColor: color, border: color === '#FFFFFF' ? '1px solid hsl(var(--border))' : 'none' }}
                />
              ))}
              <button
                onClick={() => setIsEraser(!isEraser)}
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center bg-muted transition-all',
                  isEraser && 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110'
                )}
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>

            {/* Brush Size & Actions */}
            <div className="flex items-center gap-4">
              <div className="flex-1 flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-8">{brushSize}px</span>
                <Slider
                  value={[brushSize]}
                  onValueChange={(val) => setBrushSize(val[0])}
                  min={1}
                  max={50}
                  step={1}
                  className="flex-1"
                />
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                >
                  <Undo2 className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                >
                  <Redo2 className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={handleClear}>
                  <Trash2 className="w-5 h-5 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
