import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Heart } from 'lucide-react';

export interface Memory {
  id: number;
  imageUrl: string;
  caption: string;
}

interface GalleryProps {
  memories: Memory[];
  onChangeMemories?: (newMemories: Memory[]) => void;
  isEditMode: boolean;
}

const DEFAULT_MEMORIES: Memory[] = [
  {
    id: 1,
    imageUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=500&q=80',
    caption: 'Lần đầu tiên mình gặp nhau... 💕'
  },
  {
    id: 2,
    imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=500&q=80',
    caption: 'Những buổi hẹn hò ngập tràn tiếng cười 🌸'
  },
  {
    id: 3,
    imageUrl: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=500&q=80',
    caption: 'Anh muốn trân trọng từng khoảnh khắc bên em... ✨'
  }
];

export default function Gallery({ memories, onChangeMemories, isEditMode }: GalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeMemories = memories.length > 0 ? memories : DEFAULT_MEMORIES;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeMemories.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeMemories.length) % activeMemories.length);
  };

  const handleDelete = (id: number) => {
    if (!onChangeMemories) return;
    const updated = activeMemories.filter((m) => m.id !== id);
    onChangeMemories(updated);
    if (currentIndex >= updated.length && updated.length > 0) {
      setCurrentIndex(updated.length - 1);
    }
  };

  const handleAddMemory = () => {
    if (!onChangeMemories) return;
    const caption = prompt('Nhập chú thích cho kỷ niệm mới:', 'Kỷ niệm ngọt ngào... ❤️');
    if (!caption) return;
    const imageUrl = prompt('Nhập link hình ảnh Unsplash hoặc ảnh online:', 'https://images.unsplash.com/photo-1494972308805-463bc619b34e?auto=format&fit=crop&w=500&q=80');
    if (!imageUrl) return;

    const newMemory: Memory = {
      id: Date.now(),
      imageUrl,
      caption,
    };
    onChangeMemories([...activeMemories, newMemory]);
    setCurrentIndex(activeMemories.length); // go to newly added memory
  };

  const currentMemory = activeMemories[currentIndex] || null;

  return (
    <div className="w-full flex flex-col items-center mt-6">
      <div className="flex items-center gap-2 mb-3">
        <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" />
        <h3 className="font-cute text-base md:text-lg font-bold text-rose-700">Kỷ niệm ngọt ngào của tụi mình</h3>
      </div>

      {activeMemories.length === 0 ? (
        <div className="bg-rose-50/50 rounded-2xl p-6 border border-rose-100 text-center text-sm text-rose-600 max-w-sm w-full">
          Chưa có kỷ niệm nào được lưu trữ. Nhấp vào "Chỉnh sửa" để thêm kỷ niệm mới!
          {isEditMode && (
            <button
              onClick={handleAddMemory}
              className="mt-3 inline-flex items-center gap-1.5 bg-rose-500 text-white font-bold py-1.5 px-4 rounded-xl hover:bg-rose-600 transition"
            >
              <Plus className="w-4 h-4" /> Thêm kỷ niệm
            </button>
          )}
        </div>
      ) : (
        <div className="relative w-full max-w-sm aspect-[4/3] bg-white rounded-3xl overflow-hidden shadow-lg border-4 border-white/80 group">
          {/* Main Slide Carousel with Animation */}
          <AnimatePresence mode="wait">
            {currentMemory && (
              <motion.div
                key={currentMemory.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex flex-col"
              >
                {/* Photo */}
                <div className="relative flex-grow bg-rose-50 overflow-hidden">
                  <img
                    src={currentMemory.imageUrl}
                    alt={currentMemory.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {/* Delete button (only in edit mode) */}
                  {isEditMode && onChangeMemories && (
                    <button
                      onClick={() => handleDelete(currentMemory.id)}
                      className="absolute top-2 right-2 p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-full transition shadow z-10"
                      title="Xóa kỷ niệm này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Caption bar */}
                <div className="bg-rose-50/90 backdrop-blur-sm p-3.5 border-t border-rose-100 text-center">
                  <p className="text-rose-800 font-semibold text-xs md:text-sm tracking-wide">
                    {currentMemory.caption}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Arrows (if more than 1 memory) */}
          {activeMemories.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/60 hover:bg-white/90 text-rose-700 p-1.5 rounded-full transition shadow-md z-10 hover:scale-110 active:scale-90"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/60 hover:bg-white/90 text-rose-700 p-1.5 rounded-full transition shadow-md z-10 hover:scale-110 active:scale-90"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Slide dots */}
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 bg-black/30 px-2.5 py-1 rounded-full backdrop-blur-sm">
            {activeMemories.map((_, index) => (
              <span
                key={index}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  index === currentIndex ? 'bg-white scale-125' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Edit addition button */}
      {isEditMode && activeMemories.length > 0 && (
        <button
          onClick={handleAddMemory}
          className="mt-3 inline-flex items-center gap-1.5 bg-rose-100 text-rose-700 font-bold py-1.5 px-4 rounded-full text-xs hover:bg-rose-200 transition shadow-sm border border-rose-200"
        >
          <Plus className="w-3.5 h-3.5" /> Thêm kỷ niệm mới
        </button>
      )}
    </div>
  );
}
