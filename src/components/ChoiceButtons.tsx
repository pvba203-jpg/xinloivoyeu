import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, HeartCrack } from 'lucide-react';

interface ChoiceButtonsProps {
  onAccept: () => void;
  beggingMessages: string[];
}

export default function ChoiceButtons({ onAccept, beggingMessages }: ChoiceButtonsProps) {
  const [clickCount, setClickCount] = useState(0);
  const [currentMessage, setCurrentMessage] = useState<string>('');
  const [isShaking, setIsShaking] = useState(false);

  // Shrink ratio per click (80%)
  const noScale = Math.pow(0.8, clickCount);
  const noOpacity = Math.max(0.1, 1 - clickCount * 0.18);
  const yesScale = 1 + clickCount * 0.35;

  const handleNoClick = () => {
    setIsShaking(true);
    const newCount = clickCount + 1;
    setClickCount(newCount);

    // Pick a random plea message, making sure it isn't the same as the previous one if possible
    const availableMessages = beggingMessages.length > 0 ? beggingMessages : [
      "Cho anh thêm một cơ hội nha 🥺",
      "Anh biết mình sai rồi...",
      "Đừng bấm nữa mà 😭",
      "Anh hứa sẽ sửa đổi ❤️"
    ];
    
    let randomMsg = availableMessages[Math.floor(Math.random() * availableMessages.length)];
    // Fallback search to vary
    if (randomMsg === currentMessage && availableMessages.length > 1) {
      const filtered = availableMessages.filter(m => m !== currentMessage);
      randomMsg = filtered[Math.floor(Math.random() * filtered.length)];
    }
    setCurrentMessage(randomMsg);
  };

  useEffect(() => {
    if (isShaking) {
      const timer = setTimeout(() => setIsShaking(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isShaking]);

  const showNoButton = clickCount < 6;

  return (
    <div className="flex flex-col items-center justify-center gap-8 w-full mt-6 relative select-none">
      {/* Dynamic Pleading Message with Bubble styling */}
      <AnimatePresence mode="wait">
        {currentMessage && showNoButton && (
          <motion.div
            key={currentMessage}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="bg-rose-50 border border-rose-100 text-rose-700 font-bold px-6 py-3 rounded-2xl shadow-md text-center text-sm md:text-base max-w-sm flex items-center justify-center gap-2 animate-bounce"
          >
            <span>{currentMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Buttons Layout Grid/Flex */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 md:gap-8 min-h-[140px] w-full max-w-xl px-4">
        {/* YES BUTTON (💖 Em đồng ý) */}
        <motion.button
          id="btn-agree"
          onClick={onAccept}
          animate={{ scale: yesScale }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="relative inline-flex items-center gap-3 bg-gradient-to-r from-emerald-400 via-pink-500 to-rose-500 text-white font-extrabold py-4 px-10 rounded-full text-lg md:text-xl shadow-lg shadow-pink-200 cursor-pointer transition-transform hover:shadow-xl active:scale-95 duration-100 whitespace-nowrap z-30"
          style={{
            // Limit oversized button on desktop to keep visual elegance
            maxWidth: '100%',
          }}
        >
          <span className="flex items-center gap-2">
            💖 Em đồng ý
          </span>
          {/* Heartbeat glowing overlay when it gets big */}
          {clickCount > 2 && (
            <span className="absolute inset-0 rounded-full bg-rose-400 opacity-20 animate-ping -z-10" />
          )}
        </motion.button>

        {/* NO BUTTON (😤 Không) */}
        {showNoButton && (
          <motion.button
            id="btn-reject"
            onClick={handleNoClick}
            animate={{
              scale: noScale,
              opacity: noOpacity,
              x: isShaking ? [-6, 6, -6, 6, 0] : 0,
            }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 15,
              x: { duration: 0.25 },
            }}
            className="inline-flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3.5 px-8 rounded-full text-base border border-gray-300 shadow-sm cursor-pointer whitespace-nowrap active:scale-90 select-none z-20"
          >
            😤 Không
            {clickCount > 0 && <HeartCrack className="w-4 h-4 text-gray-500" />}
          </motion.button>
        )}
      </div>

      {/* Background hint when things get desperate */}
      {clickCount >= 5 && showNoButton && (
        <p className="text-rose-500 text-xs font-semibold italic animate-pulse">
          Nút "Không" sắp biến mất rồi đó nha... 😉
        </p>
      )}
    </div>
  );
}
