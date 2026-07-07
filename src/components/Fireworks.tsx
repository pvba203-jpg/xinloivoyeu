import { useEffect, useRef } from 'react';

export default function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle class
    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
      gravity: number;
      fade: number;

      constructor(x: number, y: number, color: string) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.color = color;
        this.size = Math.random() * 3 + 1.5;
        this.gravity = 0.08;
        this.fade = Math.random() * 0.015 + 0.01;
      }

      update() {
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.fade;
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.globalAlpha = this.alpha;
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fillStyle = this.color;
        // Make particles glow
        c.shadowBlur = 8;
        c.shadowColor = this.color;
        c.fill();
        c.restore();
      }
    }

    // Rocket class
    class Rocket {
      x: number;
      y: number;
      tx: number;
      ty: number;
      vx: number;
      vy: number;
      color: string;
      trail: { x: number; y: number }[];

      constructor(x: number, y: number, tx: number, ty: number, color: string) {
        this.x = x;
        this.y = y;
        this.tx = tx;
        this.ty = ty;
        const angle = Math.atan2(ty - y, tx - x);
        const speed = Math.random() * 6 + 10;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.color = color;
        this.trail = [];
      }

      update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 8) this.trail.shift();

        this.x += this.vx;
        this.y += this.vy;

        // Check if close to target
        const dist = Math.hypot(this.tx - this.x, this.ty - this.y);
        return dist < 12 || this.vy >= 0; // explode near target or at peak
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.beginPath();
        c.arc(this.x, this.y, 3, 0, Math.PI * 2);
        c.fillStyle = this.color;
        c.shadowBlur = 10;
        c.shadowColor = this.color;
        c.fill();

        // Draw trail
        c.beginPath();
        if (this.trail.length > 0) {
          c.moveTo(this.trail[0].x, this.trail[0].y);
          for (let i = 1; i < this.trail.length; i++) {
            c.lineTo(this.trail[i].x, this.trail[i].y);
          }
        }
        c.strokeStyle = this.color;
        c.lineWidth = 1.5;
        c.globalAlpha = 0.4;
        c.stroke();
        c.restore();
      }
    }

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];
    const colors = [
      '#ff2a6d', // bright pink
      '#05d9e8', // cyan
      '#01012b', // dark deep blue
      '#f53f5c', // bright red-rose
      '#fbbf24', // amber gold
      '#a855f7', // purple
      '#ec4899', // pink-500
      '#34d399', // emerald
    ];

    const spawnRocket = () => {
      const startX = Math.random() * canvas.width;
      const startY = canvas.height;
      const targetX = Math.random() * (canvas.width * 0.8) + canvas.width * 0.1;
      const targetY = Math.random() * (canvas.height * 0.5) + canvas.height * 0.1;
      const color = colors[Math.floor(Math.random() * colors.length)];
      rockets.push(new Rocket(startX, startY, targetX, targetY, color));
    };

    // Initial rockets burst
    for (let i = 0; i < 5; i++) {
      setTimeout(spawnRocket, i * 400);
    }

    // Auto spawn rockets
    const rocketInterval = setInterval(spawnRocket, 1200);

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'; // trailing effect
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];
        const exploded = rocket.update();
        if (exploded) {
          // Create particles
          const particleCount = Math.floor(Math.random() * 40) + 60;
          for (let j = 0; j < particleCount; j++) {
            particles.push(new Particle(rocket.x, rocket.y, rocket.color));
          }
          rockets.splice(i, 1);
        } else {
          rocket.draw(ctx);
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        if (p.alpha <= 0) {
          particles.splice(i, 1);
        } else {
          p.draw(ctx);
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      clearInterval(rocketInterval);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
