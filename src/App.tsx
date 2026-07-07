import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Stars } from 'lucide-react';
import { AppSettings, AppStage } from './types';
import Intro from './components/Intro';
import Letter from './components/Letter';
import Hearts from './components/Hearts';
import Fireworks from './components/Fireworks';
import { Memory } from './components/Gallery';

const LOCAL_STORAGE_KEY_SETTINGS = 'love_apology_settings';
const LOCAL_STORAGE_KEY_MEMORIES = 'love_apology_memories';

const DEFAULT_SETTINGS: AppSettings = {
  senderName: 'Anh',
  receiverName: 'Em',
  letterTitle: 'Gửi em bé bé bỏng của anh, 🌸',
  letterContent: 'Anh biết thời gian qua anh đã lỡ làm em giận và buồn nhiều... Thật lòng anh không hề cố ý đâu. Không có em bên cạnh, cuộc sống của anh trống trải và tẻ nhạt lắm.\n\nEm là điều ngọt ngào nhất, tuyệt vời nhất từng đến bên đời anh. Cho anh xin lỗi em yêu nhé, hãy cho anh thêm một cơ hội để sửa đổi, bù đắp và yêu thương em nhiều hơn mỗi ngày nha. ❤️',
  avatar1: 'file:///C:/Users/Administrator/Downloads/z8015954892996_357be7f38bd09694b57c58300102bcfc.jpg',
  avatar2: 'file:///C:/Users/Administrator/Downloads/z8015954930937_9fd69702c6edb294e2dd954dbe89b443.jpg',
  backgroundImage: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&h=800&q=80',
  musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  isSynthEnabled: true, // Default to gorgeous offline-capable music box synthesizer!
  beggingMessages: [
    "Cho anh thêm một cơ hội nha 🥺",
    "Anh biết mình sai rồi...",
    "Đừng bấm nút Không nữa mà 😭",
    "Anh hứa ngoan ngoãn sửa đổi ❤️",
    "Bé tha thứ cho anh nha, yêu bé nhất trần đời 💖",
    "Năn nỉ bé yêu luôn á 😭",
    "Anh hứa sau này không chọc em giận nữa 🥺"
  ]
};

const DEFAULT_MEMORIES: Memory[] = [
  {
    id: 1,
    imageUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=500&q=80',
    caption: 'Lần đầu tiên tụi mình gặp gỡ... 💕'
  },
  {
    id: 2,
    imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=500&q=80',
    caption: 'Những buổi hẹn hò đầy ắp nụ cười ngây ngô 🌸'
  },
  {
    id: 3,
    imageUrl: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=500&q=80',
    caption: 'Anh hứa sẽ nâng niu từng giây phút bên em... ✨'
  }
];

export default function App() {
  const [stage, setStage] = useState<AppStage>('intro');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [memories, setMemories] = useState<Memory[]>(DEFAULT_MEMORIES);

  // Load configuration on mount
  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(LOCAL_STORAGE_KEY_SETTINGS);
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }

      const storedMemories = localStorage.getItem(LOCAL_STORAGE_KEY_MEMORIES);
      if (storedMemories) {
        setMemories(JSON.parse(storedMemories));
      }
    } catch (e) {
      console.error('Error loading config from localStorage:', e);
    }
  }, []);

  // Update Settings helper and save to localStorage
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_SETTINGS, JSON.stringify(updated));
    } catch (e) {
      console.error('Error saving settings:', e);
    }
  };

  // Update Memories helper and save to localStorage
  const handleUpdateMemories = (newMemories: Memory[]) => {
    setMemories(newMemories);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_MEMORIES, JSON.stringify(newMemories));
    } catch (e) {
      console.error('Error saving memories:', e);
    }
  };

  // Play lovely chime bell sound using Web Audio API on acceptance
  const playSuccessSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      const playBellNote = (freq: number, delay: number, vol: number = 0.25) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

        gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
        gainNode.gain.linearRampToValueAtTime(vol, ctx.currentTime + delay + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 1.8);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 2.5);
      };

      // Play a beautiful, sparkling romantic arpeggio chord (C Major add 9)
      playBellNote(261.63, 0.0, 0.15);  // C4
      playBellNote(329.63, 0.15, 0.15); // E4
      playBellNote(392.00, 0.3, 0.15);  // G4
      playBellNote(523.25, 0.45, 0.2);  // C5
      playBellNote(587.33, 0.6, 0.2);   // D5 (add9)
      playBellNote(659.25, 0.75, 0.25); // E5
      playBellNote(783.99, 0.9, 0.25);  // G5
      playBellNote(1046.50, 1.05, 0.25); // C6
    } catch (err) {
      console.warn('Could not launch Web Audio success chime:', err);
    }
  };

  const handleStart = () => {
    setStage('letter');
  };

  const handleAccept = () => {
    playSuccessSound();
    setStage('accepted');
  };

  const resetProgress = () => {
    setStage('intro');
  };

  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden font-sans transition-colors duration-1000 select-none"
      style={{
        backgroundColor: stage === 'accepted' ? '#fff1f2' : '#fff5f6'
      }}
    >
      {/* Background image with high-contrast blurred overlay */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src={settings.backgroundImage}
          alt="Apology backdrop"
          className="w-full h-full object-cover filter transition-all duration-1000"
          style={{
            // Keep it soft, beautiful and faded
            opacity: stage === 'accepted' ? 0.22 : 0.15,
            filter: 'blur(3px)'
          }}
          referrerPolicy="no-referrer"
        />
        {/* Sweet color gradient filter */}
        <div className="absolute inset-0 bg-gradient-to-b from-rose-50/10 via-rose-100/30 to-rose-200/20 mix-blend-multiply" />
      </div>

      {/* BACKGROUND FLOATING HEARTS */}
      <Hearts burst={stage === 'accepted'} />

      {/* FIREWORKS CANVAS (Only on Accepted Screen) */}
      {stage === 'accepted' && <Fireworks />}

      {/* MAIN SCREEN ROUTING VIEW */}
      <main className="flex-grow flex items-center justify-center w-full z-10">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div
              key="intro-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <Intro
                onStart={handleStart}
                senderName={settings.senderName}
                receiverName={settings.receiverName}
              />
            </motion.div>
          )}

          {stage === 'letter' && (
            <motion.div
              key="letter-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <Letter
                settings={settings}
                updateSettings={handleUpdateSettings}
                onAccept={handleAccept}
                memories={memories}
                onChangeMemories={handleUpdateMemories}
              />
            </motion.div>
          )}

          {stage === 'accepted' && (
            <motion.div
              key="accepted-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="w-full"
            >
              <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 text-center z-10 relative">
                {/* Floating Big Sparkling Hearts Group */}
                <div className="relative mb-6">
                  <motion.div
                    animate={{ scale: [1, 1.15, 1], rotate: [-4, 4, -4] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                    className="text-rose-500 flex items-center justify-center drop-shadow-[0_4px_20px_rgba(244,63,94,0.6)]"
                  >
                    <Heart className="w-24 h-24 fill-rose-500" />
                  </motion.div>
                  <div className="absolute -top-3 -right-3 text-amber-400 animate-sparkle">
                    <Stars className="w-8 h-8 fill-amber-300" />
                  </div>
                  <div className="absolute -bottom-3 -left-3 text-pink-400 animate-sparkle" style={{ animationDelay: '1s' }}>
                    <Heart className="w-8 h-8 fill-pink-400" />
                  </div>
                </div>

                {/* Heartwarming Congratulations card */}
                <div className="bg-white/85 backdrop-blur-md border-2 border-rose-200/50 p-8 md:p-12 rounded-[40px] shadow-2xl max-w-lg w-full relative overflow-hidden">
                  <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-100 rounded-full blur-3xl opacity-60" />
                  <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-pink-100 rounded-full blur-3xl opacity-60" />

                  <h1 className="font-cute text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-rose-500 to-pink-600 mb-6 drop-shadow-sm leading-relaxed">
                    Cám ơn em đã tha thứ cho anh! ❤️
                  </h1>

                  <p className="text-gray-700 font-sans text-base md:text-lg leading-relaxed mb-8">
                    Anh hứa từ nay sẽ ngoan ngoãn hơn, yêu chiều và thấu hiểu em bé {settings.receiverName} của anh mỗi ngày. 💖 Tụi mình sẽ cùng viết tiếp thật nhiều kỷ niệm thật ngọt ngào nhé!
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button
                      onClick={resetProgress}
                      className="inline-flex items-center gap-2 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold py-3.5 px-8 rounded-full text-sm transition-all shadow-sm border border-rose-200 cursor-pointer"
                    >
                      Xem lại thư xin lỗi 💌
                    </button>
                    
                    <button
                      onClick={() => {
                        // Clear customization and reload defaults to start fresh
                        if (confirm('Bạn có chắc muốn đặt lại tất cả thông tin về mặc định không?')) {
                          localStorage.clear();
                          window.location.reload();
                        }
                      }}
                      className="text-gray-400 hover:text-rose-500 text-xs font-semibold cursor-pointer underline transition"
                    >
                      Đặt lại cấu hình mặc định 🔄
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Tiny clean footer watermark */}
      <footer className="py-4 text-center text-[10px] text-rose-400/80 tracking-widest uppercase font-cute z-10 w-full relative">
        Trọn Vẹn Yêu Thương • 2026 ❤️
      </footer>
    </div>
  );
}
