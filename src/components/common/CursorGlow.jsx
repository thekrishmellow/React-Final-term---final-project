import React, { useState, useEffect, useCallback, useRef } from 'react';

/**
 * CursorGlow — A premium, cursor-reactive ambient light system.
 * Features:
 * - Smooth emerald gradient glow that tracks the mouse
 * - Floating particles that drift organically
 * - Interactive magnetic repulsion — particles push away from cursor
 * - GPU-accelerated transforms for 60fps performance
 */
const CursorGlow = () => {
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });
  const [isVisible, setIsVisible] = useState(false);
  const particlesRef = useRef([]);
  const animFrameRef = useRef(null);
  const canvasRef = useRef(null);

  // Generate particles once
  useEffect(() => {
    const count = 40;
    particlesRef.current = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      baseX: Math.random() * window.innerWidth,
      baseY: Math.random() * window.innerHeight,
      vx: 0,
      vy: 0,
      size: Math.random() * 2.5 + 0.5,
      speed: Math.random() * 0.3 + 0.1,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.4 + 0.1,
    }));
  }, []);

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    if (!isVisible) setIsVisible(true);
  }, [isVisible]);

  const handleMouseLeave = useCallback(() => {
    setIsVisible(false);
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseMove, handleMouseLeave]);

  // Canvas animation loop for magnetic particle interaction
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let running = true;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const time = Date.now() * 0.001;
      const particles = particlesRef.current;

      particles.forEach((p) => {
        // Organic floating motion
        const floatX = Math.sin(time * p.speed + p.phase) * 30;
        const floatY = Math.cos(time * p.speed * 0.7 + p.phase) * 20;

        // Target position (base + float)
        let targetX = p.baseX + floatX;
        let targetY = p.baseY + floatY;

        // Magnetic repulsion from cursor
        const dx = p.x - mousePos.x;
        const dy = p.y - mousePos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repulsionRadius = 180;

        if (dist < repulsionRadius && dist > 0) {
          const force = (1 - dist / repulsionRadius) * 60;
          targetX += (dx / dist) * force;
          targetY += (dy / dist) * force;
        }

        // Smooth interpolation toward target
        p.x += (targetX - p.x) * 0.04;
        p.y += (targetY - p.y) * 0.04;

        // Draw particle
        const glowOpacity = dist < repulsionRadius ? p.opacity * 1.5 : p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(16, 185, 129, ${Math.min(glowOpacity, 0.6)})`;
        ctx.fill();

        // Draw subtle connection lines between nearby particles
        particles.forEach((p2) => {
          if (p.id >= p2.id) return;
          const d = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${0.06 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [mousePos]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden">
      {/* Canvas for interactive particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* Primary cursor glow — soft emerald radiance */}
      <div
        className="absolute rounded-full transition-opacity duration-500"
        style={{
          left: mousePos.x - 300,
          top: mousePos.y - 300,
          width: 600,
          height: 600,
          background: 'radial-gradient(circle, rgba(16,185,129,0.07) 0%, rgba(16,185,129,0.02) 35%, transparent 65%)',
          opacity: isVisible ? 1 : 0,
          transform: 'translate3d(0,0,0)', // GPU acceleration
        }}
      />

      {/* Secondary warm halo */}
      <div
        className="absolute rounded-full transition-opacity duration-700"
        style={{
          left: mousePos.x - 200,
          top: mousePos.y - 200,
          width: 400,
          height: 400,
          background: 'radial-gradient(circle, rgba(245,240,232,0.03) 0%, transparent 55%)',
          opacity: isVisible ? 1 : 0,
          transform: 'translate3d(0,0,0)',
        }}
      />

      {/* Tiny bright core dot */}
      <div
        className="absolute rounded-full transition-opacity duration-300"
        style={{
          left: mousePos.x - 4,
          top: mousePos.y - 4,
          width: 8,
          height: 8,
          background: 'radial-gradient(circle, rgba(16,185,129,0.4) 0%, transparent 100%)',
          opacity: isVisible ? 1 : 0,
          transform: 'translate3d(0,0,0)',
        }}
      />
    </div>
  );
};

export default CursorGlow;
