import React, { useEffect, useState, useRef, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Music, Settings, Sparkles, Check, Edit3 } from 'lucide-react';
import ChoiceButtons from './ChoiceButtons';
import Gallery, { Memory } from './Gallery';
import { AppSettings } from '../types';

interface LetterProps {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  onAccept: () => void;
  memories: Memory[];
  onChangeMemories: (newMemories: Memory[]) => void;
}

// Built-in Web Audio API Music Box synthesizer playing a beautiful romantic melody
class CuteMusicBox {
  private audioCtx: AudioContext | null = null;
  private isPlaying = false;
  private timeoutIds: any[] = [];
  private currentNoteIndex = 0;

  // Romantic lullaby melody (notes and durations in beats)
  // C major / A minor sweet progression
  private melody = [
    { note: 'E5', dur: 1 }, { note: 'G5', dur: 1 }, { note: 'A5', dur: 2 },
    { note: 'G5', dur: 1 }, { note: 'E5', dur: 1 }, { note: 'D5', dur: 2 },
    { note: 'C5', dur: 1 }, { note: 'E5', dur: 1 }, { note: 'G5', dur: 2 },
    { note: 'F5', dur: 1 }, { note: 'E5', dur: 1 }, { note: 'D5', dur: 2 },
    
    { note: 'E5', dur: 1 }, { note: 'G5', dur: 1 }, { note: 'A5', dur: 2 },
    { note: 'B5', dur: 1 }, { note: 'C6', dur: 1 }, { note: 'A5', dur: 2 },
    { note: 'G5', dur: 1 }, { note: 'E5', dur: 1 }, { note: 'C5', dur: 2 },
    { note: 'D5', dur: 15 }, { note: 'E5', dur: 0.5 }, { note: 'C5', dur: 2 },
  ];

  private noteFreqs: { [key: string]: number } = {
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46,
    'G5': 783.99, 'A5': 880.00, 'B5': 987.77, 'C6': 1046.50
  };

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // Lazy load audio context
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    this.audioCtx = new AudioContextClass();
    this.currentNoteIndex = 0;
    this.playLoop();
  }

  stop() {
    this.isPlaying = false;
    this.timeoutIds.forEach(clearTimeout);
    this.timeoutIds = [];
    if (this.audioCtx) {
      this.audioCtx.close();
      this.audioCtx = null;
    }
  }

  private playLoop() {
    if (!this.isPlaying || !this.audioCtx) return;

    const tempo = 110; // BPM
    const beatDuration = 60 / tempo;

    const playNextNote = () => {
      if (!this.isPlaying || !this.audioCtx) return;

      const noteData = this.melody[this.currentNoteIndex];
      const freq = this.noteFreqs[noteData.note];
      const duration = noteData.dur * beatDuration;

      if (freq) {
        this.synthTone(freq, duration);
      }

      this.currentNoteIndex = (this.currentNoteIndex + 1) % this.melody.length;
      
      const nextDelay = duration * 1000;
      const tid = setTimeout(playNextNote, nextDelay);
      this.timeoutIds.push(tid);
    };

    playNextNote();
  }

  private synthTone(freq: number, duration: number) {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx;

    // Music box tone structure: Sine wave + brief triangle pluck + high decay
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const delayNode = ctx.createDelay();
    const delayGain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, ctx.currentTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, ctx.currentTime); // Subtly double octave

    // Volume envelope
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.03); // Fast attack pluck
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration * 1.8); // Long ring ring ring decay

    // Delay lines (giving space, echo, sweet stereo feel)
    delayNode.delayTime.setValueAtTime(0.3, ctx.currentTime);
    delayGain.gain.setValueAtTime(0.08, ctx.currentTime);

    // Routings
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Echo feedback
    gainNode.connect(delayNode);
    delayNode.connect(delayGain);
    delayGain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + duration * 2);
    osc2.stop(ctx.currentTime + duration * 2);
  }
}

export default function Letter({ settings, updateSettings, onAccept, memories, onChangeMemories }: LetterProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isCustomPanelOpen, setIsCustomPanelOpen] = useState(false);

  // Audio references
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<CuteMusicBox | null>(null);

  const chars = Array.from(settings.letterContent.normalize('NFC'));

  // Letter content typing trigger
  useEffect(() => {
    setCurrentIndex(0);
    setIsTypingComplete(false);
  }, [settings.letterContent]);

  useEffect(() => {
    if (currentIndex >= chars.length) {
      setIsTypingComplete(true);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
    }, 40); // Warm speed typing

    return () => clearTimeout(timer);
  }, [currentIndex, chars.length]);

  const typedText = chars.slice(0, currentIndex).join('');

  // Handle background music triggering (with fallback to custom music-box synth)
  useEffect(() => {
    // Instantiate our custom music box synth once
    if (!synthRef.current) {
      synthRef.current = new CuteMusicBox();
    }

    // Auto-play music on letter load
    playMusic();

    return () => {
      stopAllMusic();
    };
  }, [settings.isSynthEnabled, settings.musicUrl]);

  const playMusic = () => {
    stopAllMusic();
    setIsMusicPlaying(true);

    if (settings.isSynthEnabled) {
      // Start Web Audio Synth
      if (synthRef.current) {
        synthRef.current.start();
      }
    } else {
      // Start MP3 Player
      if (audioRef.current) {
        audioRef.current.src = settings.musicUrl;
        audioRef.current.loop = true;
        audioRef.current.volume = 0.55;
        audioRef.current.play().catch((err) => {
          console.log("Audio autoplay was restricted or failed. Fallback to Synth enabled.", err);
          // Fallback to synth if mp3 is blocked
          updateSettings({ isSynthEnabled: true });
        });
      }
    }
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      stopAllMusic();
      setIsMusicPlaying(false);
    } else {
      playMusic();
    }
  };

  const stopAllMusic = () => {
    if (synthRef.current) {
      synthRef.current.stop();
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  // Profile image uploaders
  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>, isFirst: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          if (isFirst) {
            updateSettings({ avatar1: event.target.result as string });
          } else {
            updateSettings({ avatar2: event.target.result as string });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Background Image uploader
  const handleBgUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          updateSettings({ backgroundImage: event.target.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Add custom pleading message helper
  const handleAddPlea = () => {
    const text = prompt('Nhập câu năn nỉ mới của bạn:');
    if (text) {
      updateSettings({ beggingMessages: [...settings.beggingMessages, text] });
    }
  };

  const handleRemovePlea = (idx: number) => {
    const updated = [...settings.beggingMessages];
    updated.splice(idx, 1);
    updateSettings({ beggingMessages: updated });
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-screen py-10 px-4 w-full z-10 relative">
      {/* Invisible HTML5 Audio component */}
      <audio ref={audioRef} className="hidden" />

      {/* Floating Control Hub: Music player controls and custom edit panel toggle */}
      <div className="fixed top-4 right-4 flex items-center gap-2.5 z-40">
        {/* Play/Mute Audio Button */}
        <button
          onClick={toggleMusic}
          className={`flex items-center justify-center p-3.5 rounded-full shadow-lg backdrop-blur-md transition-all active:scale-95 duration-200 cursor-pointer ${
            isMusicPlaying
              ? 'bg-rose-500 text-white animate-pulse'
              : 'bg-white/85 text-rose-500 border border-rose-200 hover:bg-rose-50'
          }`}
          title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
        >
          {isMusicPlaying ? (
            <div className="flex items-center gap-1.5">
              <Music className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
              <Volume2 className="w-4 h-4" />
            </div>
          ) : (
            <VolumeX className="w-5 h-5" />
          )}
        </button>

        {/* Settings panel button */}
        <button
          onClick={() => setIsCustomPanelOpen(!isCustomPanelOpen)}
          className={`flex items-center justify-center p-3.5 rounded-full shadow-lg backdrop-blur-md transition-all active:scale-95 duration-200 border cursor-pointer ${
            isCustomPanelOpen
              ? 'bg-purple-600 text-white border-purple-500'
              : 'bg-white/85 text-purple-600 border-purple-200 hover:bg-purple-50'
          }`}
          title="Chỉnh sửa trang"
        >
          <Settings className={`w-5 h-5 ${isCustomPanelOpen ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* MAIN CONTAINER: Flex alignment of Boy Avatar - Apology Letter - Girl Avatar */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-10 md:gap-14 w-full max-w-5xl mt-6">
        
        {/* BOY AVATAR (LEFT SIDE) */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col items-center text-center group"
        >
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-rose-300 blur-md opacity-40 scale-105 group-hover:scale-110 transition-transform" />
            <img
              src={settings.avatar1}
              alt={settings.senderName}
              className="w-24 h-24 md:w-28 md:h-28 rounded-full border-4 border-white shadow-md object-cover relative z-10 transition-transform duration-300 group-hover:rotate-6"
              referrerPolicy="no-referrer"
            />
            {isCustomPanelOpen && (
              <label className="absolute bottom-0 right-0 p-1.5 bg-purple-500 text-white rounded-full cursor-pointer shadow border border-white hover:bg-purple-600 transition z-20">
                <Edit3 className="w-3.5 h-3.5" />
                <input type="file" accept="image/*" onChange={(e) => handleAvatarUpload(e, true)} className="hidden" />
              </label>
            )}
          </div>
          <span className="mt-3 font-cute text-sm md:text-base font-extrabold text-rose-700 bg-white/70 backdrop-blur-sm px-4 py-1.5 rounded-full border border-rose-100 shadow-sm relative z-10">
            👦🏻 {settings.senderName}
          </span>
        </motion.div>

        {/* APOLOGY LETTER (MIDDLE CANVAS) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex-grow max-w-2xl w-full"
        >
          <div className="letter-paper border-4 border-rose-200/60 rounded-[36px] shadow-2xl p-6 md:p-10 relative overflow-hidden transition-all">
            {/* Top vintage stamp decoration */}
            <div className="absolute top-4 right-6 w-12 h-14 border border-dashed border-rose-300 flex items-center justify-center rounded bg-rose-50/50 rotate-12 select-none opacity-85">
              <Sparkles className="w-5 h-5 text-rose-400 animate-pulse" />
            </div>

            {/* Letter Title */}
            <h2 className="font-serif italic text-xl md:text-2xl font-semibold text-rose-800 border-b border-dashed border-rose-200 pb-3 mb-5 pr-14 leading-relaxed">
              {settings.letterTitle}
            </h2>

            {/* Letter Body typing area */}
            <div className="min-h-[140px] md:min-h-[160px] text-gray-700 font-sans text-sm md:text-base leading-loose tracking-wide whitespace-pre-line antialiased">
              {typedText}
              {!isTypingComplete && (
                <span className="inline-block w-1 h-5 ml-1 bg-rose-500 animate-pulse" />
              )}
            </div>

            {/* Signature */}
            {isTypingComplete && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-right italic font-serif text-rose-800 text-sm md:text-base mt-6 pr-4"
              >
                — Chàng trai của em, {settings.senderName} ❤️
              </motion.p>
            )}

            {/* INNER ACTION SECTION (Two option buttons) */}
            {isTypingComplete && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mt-8 pt-6 border-t border-dashed border-rose-200"
              >
                <ChoiceButtons onAccept={onAccept} beggingMessages={settings.beggingMessages} />
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* GIRL AVATAR (RIGHT SIDE) */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col items-center text-center group"
        >
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-rose-300 blur-md opacity-40 scale-105 group-hover:scale-110 transition-transform" />
            <img
              src={settings.avatar2}
              alt={settings.receiverName}
              className="w-24 h-24 md:w-28 md:h-28 rounded-full border-4 border-white shadow-md object-cover relative z-10 transition-transform duration-300 group-hover:-rotate-6"
              referrerPolicy="no-referrer"
            />
            {isCustomPanelOpen && (
              <label className="absolute bottom-0 right-0 p-1.5 bg-purple-500 text-white rounded-full cursor-pointer shadow border border-white hover:bg-purple-600 transition z-20">
                <Edit3 className="w-3.5 h-3.5" />
                <input type="file" accept="image/*" onChange={(e) => handleAvatarUpload(e, false)} className="hidden" />
              </label>
            )}
          </div>
          <span className="mt-3 font-cute text-sm md:text-base font-extrabold text-rose-700 bg-white/70 backdrop-blur-sm px-4 py-1.5 rounded-full border border-rose-100 shadow-sm relative z-10">
            👧🏻 {settings.receiverName}
          </span>
        </motion.div>

      </div>

      {/* MEMORY ALBUM COMPONENT (Placed gracefully below the letter section) */}
      <div className="w-full max-w-xl relative mt-10">
        <Gallery
          memories={memories}
          onChangeMemories={onChangeMemories}
          isEditMode={isCustomPanelOpen}
        />
      </div>

      {/* CUSTOMIZATION SETTINGS PANEL (Drawer / Modal overlay) */}
      <AnimatePresence>
        {isCustomPanelOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-20 md:left-1/2 md:-translate-x-1/2 bg-white/95 backdrop-blur-md rounded-t-[32px] md:rounded-[32px] shadow-2xl border-t md:border border-purple-100 p-6 max-w-xl w-full max-h-[75vh] md:max-h-[80vh] overflow-y-auto z-50 text-gray-800"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-600 animate-spin" style={{ animationDuration: '10s' }} />
                <h3 className="font-cute text-lg font-bold text-purple-800">Cấu hình trang xin lỗi</h3>
              </div>
              <button
                onClick={() => setIsCustomPanelOpen(false)}
                className="bg-purple-100 hover:bg-purple-200 text-purple-700 font-extrabold py-1 px-4 rounded-full text-xs transition"
              >
                Xong
              </button>
            </div>

            <div className="space-y-4 text-sm">
              {/* Names input grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Tên của bạn (Sender):</label>
                  <input
                    type="text"
                    value={settings.senderName}
                    onChange={(e) => updateSettings({ senderName: e.target.value })}
                    className="w-full p-2.5 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Tên người yêu (Receiver):</label>
                  <input
                    type="text"
                    value={settings.receiverName}
                    onChange={(e) => updateSettings({ receiverName: e.target.value })}
                    className="w-full p-2.5 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-semibold"
                  />
                </div>
              </div>

              {/* Title input */}
              <div>
                <label className="block text-gray-600 font-bold mb-1">Lời mở đầu thư:</label>
                <input
                  type="text"
                  value={settings.letterTitle}
                  onChange={(e) => updateSettings({ letterTitle: e.target.value })}
                  className="w-full p-2.5 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>

              {/* Letter Content textarea */}
              <div>
                <label className="block text-gray-600 font-bold mb-1">Nội dung bức thư:</label>
                <textarea
                  rows={4}
                  value={settings.letterContent}
                  onChange={(e) => updateSettings({ letterContent: e.target.value })}
                  className="w-full p-2.5 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 leading-relaxed text-xs md:text-sm"
                />
              </div>

              {/* Background Music Config */}
              <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-purple-900 font-bold flex items-center gap-1.5">
                    <Music className="w-4 h-4" /> Âm nhạc nền
                  </span>
                  
                  {/* Synth switch */}
                  <label className="inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.isSynthEnabled}
                      onChange={(e) => updateSettings({ isSynthEnabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    <span className="ms-2 text-xs font-semibold text-purple-700">Hộp nhạc Chibi (Synth)</span>
                  </label>
                </div>

                {!settings.isSynthEnabled && (
                  <div>
                    <label className="block text-gray-600 text-xs font-semibold mb-1">Link MP3 nhạc lãng mạn:</label>
                    <input
                      type="text"
                      value={settings.musicUrl}
                      onChange={(e) => updateSettings({ musicUrl: e.target.value })}
                      placeholder="Nhập đường dẫn file MP3"
                      className="w-full p-2 border border-purple-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-400 text-xs"
                    />
                    <span className="text-gray-400 text-[10px] block mt-1">
                      Mẹo: Nhập liên kết file MP3 có hỗ trợ CORS hoặc click nút kích hoạt Hộp nhạc Chibi ở trên.
                    </span>
                  </div>
                )}
              </div>

              {/* Custom background image upload */}
              <div>
                <label className="block text-gray-600 font-bold mb-1">Hình nền (Background) của trang:</label>
                <div className="flex gap-3 items-center">
                  <label className="flex-grow flex items-center justify-center p-3 border-2 border-dashed border-purple-200 hover:border-purple-400 rounded-xl cursor-pointer text-xs font-semibold text-purple-600 transition bg-white">
                    <span>Tải ảnh nền mới của bạn lên</span>
                    <input type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />
                  </label>
                  {settings.backgroundImage && (
                    <button
                      onClick={() => updateSettings({ backgroundImage: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&h=800&q=80' })}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2.5 rounded-xl text-xs transition border border-gray-200"
                    >
                      Đặt lại
                    </button>
                  )}
                </div>
              </div>

              {/* Custom begging messages editor */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-gray-600 font-bold">Các câu năn nỉ (Begging phrases):</label>
                  <button
                    onClick={handleAddPlea}
                    className="text-purple-600 hover:text-purple-800 font-bold text-xs flex items-center gap-1"
                  >
                    + Thêm câu
                  </button>
                </div>
                <div className="max-h-[140px] overflow-y-auto space-y-1.5 border border-purple-100 p-2 rounded-xl bg-purple-50/20">
                  {settings.beggingMessages.map((msg, index) => (
                    <div key={index} className="flex items-center justify-between bg-white p-2 rounded-lg border border-purple-100">
                      <span className="text-xs text-gray-700 font-medium truncate flex-grow mr-2">{msg}</span>
                      <button
                        onClick={() => handleRemovePlea(index)}
                        className="text-red-500 hover:text-red-700 text-[10px] font-bold"
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 text-[11px] text-gray-400 text-center italic">
                Cấu hình được tự động lưu vào trình duyệt của bạn 💾
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
