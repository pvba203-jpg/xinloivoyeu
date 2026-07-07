import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';

interface IntroProps {
  onStart: () => void;
  senderName: string;
  receiverName: string;
}

export default function Intro({ onStart, senderName, receiverName }: IntroProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const fullText = 'Anh có điều này muốn nói với em...';

  const chars = Array.from(fullText.normalize('NFC'));

  useEffect(() => {
    setCurrentIndex(0);
    setIsTypingComplete(false);
  }, [fullText]);

  useEffect(() => {
    if (currentIndex >= chars.length) {
      setIsTypingComplete(true);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
    }, 80);

    return () => clearTimeout(timer);
  }, [currentIndex, chars.length]);

  const displayText = chars.slice(0, currentIndex).join('');

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 z-10 relative text-center">
      {/* Centered Glassmorphism Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="bg-white/40 backdrop-blur-md border border-white/60 p-8 md:p-12 rounded-3xl shadow-2xl max-w-lg w-full relative overflow-hidden"
      >
        {/* Floating background glowing circles for cuteness */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-pink-300 rounded-full blur-2xl opacity-60 animate-pulse" />
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-rose-200 rounded-full blur-2xl opacity-60 animate-pulse delay-1000" />

        {/* Pulsating Big Pink Heart Icon */}
        <div className="relative mb-6 flex justify-center">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="text-rose-500 cursor-pointer drop-shadow-[0_4px_12px_rgba(244,63,94,0.4)]"
          >
            <Heart className="w-16 h-16 fill-rose-500" />
          </motion.div>
          <div className="absolute inset-0 bg-rose-400 rounded-full blur-xl opacity-20 scale-150 animate-ping -z-10" />
        </div>

        {/* Title / Question */}
        <div className="min-h-[80px] flex items-center justify-center mb-8">
          <p className="font-cute text-2xl md:text-3xl font-bold text-rose-700 leading-relaxed tracking-wide drop-shadow-sm">
            {displayText}
            {!isTypingComplete && (
              <span className="inline-block w-1.5 h-6 ml-1 bg-rose-600 animate-pulse" />
            )}
          </p>
        </div>

        {/* Start Button */}
        {isTypingComplete && (
          <motion.button
            id="btn-intro-start"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            onClick={onStart}
            className="group relative inline-flex items-center gap-3 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-bold py-4 px-10 rounded-full text-lg shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 duration-200"
          >
            <span className="relative z-10 flex items-center gap-2">
              Bắt đầu thôi <Heart className="w-5 h-5 fill-white group-hover:animate-wiggle" />
            </span>
            <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
