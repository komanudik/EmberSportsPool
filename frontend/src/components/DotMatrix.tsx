import { useEffect, useRef } from 'react';

export const DotMatrix = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const dotSpacing = 30;
    const dots: { x: number; y: number; brightness: number; targetBrightness: number }[] = [];

    for (let x = 0; x < canvas.width; x += dotSpacing) {
      for (let y = 0; y < canvas.height; y += dotSpacing) {
        dots.push({
          x,
          y,
          brightness: Math.random() * 0.3,
          targetBrightness: Math.random() * 0.3,
        });
      }
    }

    let animationId: number;
    const animate = () => {
      ctx.fillStyle = 'hsl(0, 0%, 4%)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      dots.forEach((dot) => {
        if (Math.random() < 0.01) {
          dot.targetBrightness = Math.random() * 0.6;
        }

        dot.brightness += (dot.targetBrightness - dot.brightness) * 0.05;

        const blue = Math.floor(255 * dot.brightness);
        ctx.fillStyle = `rgba(0, 217, 255, ${dot.brightness})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};
