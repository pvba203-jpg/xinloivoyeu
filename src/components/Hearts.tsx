import { useEffect, useState } from 'react';

interface Heart {
  id: number;
  left: string;
  size: number;
  delay: string;
  duration: string;
  opacity: number;
  emoji: string;
  drift: string;
}

interface HeartsProps {
  burst?: boolean;
}

const EMOJIS = ['❤️', '💖', '💝', '💕', '💗', '💓', '💘', '🌸', '✨'];

export default function Hearts({ burst = false }: HeartsProps) {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    // Generate initial ambient hearts
    const initialHeartsCount = burst ? 120 : 25;
    const initialHearts: Heart[] = Array.from({ length: initialHeartsCount }).map((_, i) => createHeart(i));
    setHearts(initialHearts);

    if (burst) {
      // Keep spawning active hearts for a beautiful continuous stream
      const interval = setInterval(() => {
        setHearts((prev) => {
          // Keep array size capped to prevent performance lag
          const kept = prev.filter((h) => parseFloat(h.delay) + parseFloat(h.duration) > 0.5).slice(-150);
          return [...kept, createHeart(Date.now() + Math.random())];
        });
      }, 150);

      return () => clearInterval(interval);
    } else {
      // Spawn slow ambient hearts
      const interval = setInterval(() => {
        setHearts((prev) => {
          const kept = prev.slice(-40);
          return [...kept, createHeart(Date.now())];
        });
      }, 1500);

      return () => clearInterval(interval);
    }
  }, [burst]);

  function createHeart(id: number): Heart {
    const left = Math.random() * 100;
    const size = burst 
      ? Math.random() * 25 + 15 // 15px to 40px
      : Math.random() * 20 + 10; // 10px to 30px
    const delay = burst ? `${Math.random() * 1.5}s` : `${Math.random() * 4}s`;
    const duration = burst ? `${Math.random() * 3 + 2.5}s` : `${Math.random() * 5 + 6}s`;
    const opacity = Math.random() * 0.4 + 0.4; // 0.4 to 0.8
    const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const drift = `${(Math.random() - 0.5) * 40}px`; // horizontal swing

    return { id, left: `${left}%`, size, delay, duration, opacity, emoji, drift };
  }

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map((heart) => (
        <span
          key={heart.id}
          className="absolute bottom-0 text-center animate-heart-float select-none transition-transform"
          style={{
            left: heart.left,
            fontSize: `${heart.size}px`,
            animationDelay: heart.delay,
            animationDuration: heart.duration,
            opacity: heart.opacity,
            textShadow: '0 2px 10px rgba(244, 63, 94, 0.2)',
            // Custom CSS variable for horizontal drifting in the float animation
            // We can style using standard tailwind & inline custom styles
            transform: `translateX(${heart.drift})`,
          }}
        >
          {heart.emoji}
        </span>
      ))}
    </div>
  );
}
