import { motion, AnimatePresence } from "motion/react";
import { X, Download, RefreshCcw } from "lucide-react";

interface FullscreenPreviewProps {
  image: string | null;
  onClose: () => void;
  onRemix: (image: string) => void;
}

export function FullscreenPreview({ image, onClose, onRemix }: FullscreenPreviewProps) {
  if (!image) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image;
    link.download = `wallpaper-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/10 rounded-full text-white backdrop-blur-md"
            id="close-preview"
          >
            <X size={24} />
          </button>

          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-[400px] aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl shadow-white/5"
          >
            <img
              src={image}
              alt="Fullscreen wallpaper preview"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          <div className="absolute bottom-10 flex gap-4 w-full justify-center px-6">
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center gap-2 py-4 bg-white text-black rounded-2xl font-bold active:scale-95 transition-transform"
              id="download-btn"
            >
              <Download size={20} />
              다운로드
            </button>
            <button
              onClick={() => onRemix(image)}
              className="flex-1 flex items-center justify-center gap-2 py-4 bg-white/10 text-white rounded-2xl font-bold backdrop-blur-md active:scale-95 transition-transform border border-white/10"
              id="remix-btn"
            >
              <RefreshCcw size={20} />
              리믹스
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
