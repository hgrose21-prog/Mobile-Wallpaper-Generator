/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from "react";
import { motion } from "motion/react";
import { Sparkles, Send, Loader2, RefreshCw, Smartphone, Image as ImageIcon } from "lucide-react";
import { generateFourWallpapers } from "./services/aiService";
import { FullscreenPreview } from "./components/FullscreenPreview";
import { cn } from "./lib/utils";

export default function App() {
  const [mood, setMood] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [wallpapers, setWallpapers] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!mood.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);
    try {
      const results = await generateFourWallpapers(mood);
      setWallpapers(results);
      // 생성 직후 결과창으로 스크롤
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      console.error(err);
      setError("배경화면 생성 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRemix = (image: string) => {
    // 리믹스는 현재 무드에 "비슷하게 더 세밀하게" 등의 문구를 추가하여 재요청
    setMood((prev) => `${prev} (예술적인 재구성)`);
    setPreviewImage(null);
    // 상태 변경 후 즉시 실행을 위해 직접 mood 전달은 못하지만 트리거는 가능
    // 여기서는 간단하게 기존 mood 기반으로 재실행
    setTimeout(() => handleGenerate(), 100);
  };

  const suggestions = [
    "비오는 서정적인 서울의 밤거리",
    "몽환적인 우주의 신비로운 성운",
    "미니멀한 파스텔 톤의 바다 풍경",
    "사이버펑크 스타일의 네온 도시"
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col max-w-md mx-auto relative overflow-x-hidden pt-12 pb-24">
      {/* Background Decor */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[100px] pointer-events-none rounded-full" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 blur-[100px] pointer-events-none rounded-full" />

      {/* Header */}
      <header className="px-6 mb-8 text-center shrink-0">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-2 mb-2"
        >
          <div className="p-2 bg-white rounded-xl">
            <Smartphone className="text-black" size={24} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tighter" id="app-logo">WallGen</h1>
        </motion.div>
        <p className="text-zinc-500 text-sm font-medium">나만의 감성으로 완성하는 9:16 배경화면</p>
      </header>

      {/* Input Section */}
      <section className="px-6 mb-12">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="relative group">
            <textarea
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="창밖으로 비가 내리는 고요한 도시 풍경..."
              className="w-full bg-zinc-900/50 border border-white/5 rounded-3xl p-6 min-h-[160px] text-lg focus:outline-none focus:ring-1 focus:ring-white/20 transition-all placeholder:text-zinc-700 resize-none glass"
              id="mood-input"
            />
            <motion.button
              type="submit"
              disabled={isGenerating || !mood.trim()}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "absolute bottom-4 right-4 p-4 rounded-2xl transition-all flex items-center justify-center shadow-lg",
                mood.trim() ? "bg-white text-black" : "bg-zinc-800 text-zinc-500 opacity-50"
              )}
              id="generate-btn"
            >
              {isGenerating ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
            </motion.button>
          </div>

          <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 no-scrollbar">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setMood(s)}
                className="px-4 py-2 bg-zinc-900/50 border border-white/5 rounded-full text-xs text-zinc-400 hover:text-white hover:border-white/20 transition-all whitespace-nowrap glass"
              >
                {s}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* Results Section */}
      <section className="flex-1 px-6 overflow-y-auto custom-scrollbar" ref={resultsRef}>
        <div className="flex items-center gap-2 mb-6">
          <Sparkles size={18} className="text-zinc-500" />
          <h2 className="text-lg font-bold">생성된 배경화면</h2>
          {wallpapers.length > 0 && !isGenerating && (
            <button 
              onClick={() => handleGenerate()}
              className="ml-auto flex items-center gap-1 text-xs text-zinc-500 hover:text-white"
              id="regenerate-hint"
            >
              <RefreshCw size={12} />
              색다른 버전으로 다시 생성
            </button>
          )}
        </div>

        {isGenerating ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[9/16] bg-zinc-900 rounded-2xl animate-pulse flex items-center justify-center border border-white/5">
                <ImageIcon className="text-zinc-800" size={32} />
              </div>
            ))}
          </div>
        ) : wallpapers.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 pb-12">
            {wallpapers.map((url, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                onClick={() => setPreviewImage(url)}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-white/20 transition-all shadow-xl"
              >
                <img
                  src={url}
                  alt={`Generated wallpaper ${idx + 1}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <div className="p-2 bg-white/10 backdrop-blur-md rounded-full shadow-lg border border-white/20">
                    <Sparkles className="text-white" size={14} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="p-6 bg-zinc-900/50 rounded-full glass">
              <ImageIcon className="text-zinc-700" size={48} />
            </div>
            <div>
              <p className="text-zinc-500 font-medium">분위기를 설명하고 이미지를 생성해보세요</p>
              <p className="text-zinc-700 text-xs mt-1">예: 새벽 공기가 느껴지는 푸른 숲속</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm text-center">
            {error}
          </div>
        )}
      </section>

      {/* Footer Info */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none">
        <div className="max-w-md mx-auto text-center pointer-events-auto">
          <p className="text-[10px] text-zinc-600 font-mono tracking-widest uppercase">Powered by Gemini AI Engine</p>
        </div>
      </footer>

      {/* Preview Modal */}
      <FullscreenPreview
        image={previewImage}
        onClose={() => setPreviewImage(null)}
        onRemix={handleRemix}
      />
    </div>
  );
}
