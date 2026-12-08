import React, { useEffect, useRef } from 'react';

export default function ParticleSpotlight() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const mouse = { x: width / 2, y: height / 2 };
    const spotlightRadius = 350; // Radius of the visible area

    // Colors matching Antiscanner / Google AI aesthetic
    const colors = ['#4285F4', '#8AB4F8', '#a855f7', '#ec4899', '#ffffff'];

    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      angle: number;
      angleSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5;
        // Subtle drift
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = (Math.random() - 0.5) * 0.02;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.angle += this.angleSpeed;

        // Wrap around
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
      }

      draw(ctx: CanvasRenderingContext2D, mouseX: number, mouseY: number) {
        // Calculate distance from mouse
        const dx = this.x - mouseX;
        const dy = this.y - mouseY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // If outside spotlight, don't draw
        if (distance > spotlightRadius) return;

        // Calculate opacity based on distance (fades out at edges)
        const opacity = 1 - (distance / spotlightRadius);
        
        ctx.save();
        ctx.globalAlpha = opacity * 0.8; // Max opacity 0.8
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Draw tiny dashes/dots
        ctx.beginPath();
        ctx.moveTo(-this.size, 0);
        ctx.lineTo(this.size, 0);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.size;
        ctx.lineCap = 'round';
        ctx.stroke();
        
        ctx.restore();
      }
    }

    const particlesArray: Particle[] = [];
    // Adjust density based on screen size
    const numParticles = Math.floor((width * height) / 3000);
    
    for (let i = 0; i < numParticles; i++) {
      particlesArray.push(new Particle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // We don't fill the background here, let the CSS handle the dark mode (#0D0D0D)
      // Just draw the particles masked by the mouse
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw(ctx, mouse.x, mouse.y);
      }

      // Draw a subtle soft glow at the exact mouse center
      const gradient = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, spotlightRadius);
      gradient.addColorStop(0, 'rgba(66, 133, 244, 0.05)');
      gradient.addColorStop(1, 'rgba(66, 133, 244, 0)');
      
      ctx.globalAlpha = 1;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, spotlightRadius, 0, Math.PI * 2);
      ctx.fill();

      requestAnimationFrame(animate);
    };

    animate();

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }} // Behind content, but visible over dark background
    />
  );
}
