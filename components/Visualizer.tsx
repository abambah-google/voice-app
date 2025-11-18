import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  volume: number;
  isActive: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ volume, isActive }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      // Clear with a fade effect for trails
      ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
      ctx.fillRect(0, 0, width, height);

      if (!isActive) {
        // Idle state: gentle pulse
        const idlePulse = Math.sin(Date.now() / 1000) * 2;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 20 + idlePulse, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.3)'; // Teal 300
        ctx.lineWidth = 2;
        ctx.stroke();
        
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // Active state: Waveform based on volume
      ctx.beginPath();
      ctx.moveTo(0, centerY);

      const bars = 50;
      const step = width / bars;
      
      // Visual amplification
      const amplitude = Math.min(height / 2, volume * height * 3); 

      for (let i = 0; i <= bars; i++) {
        const x = i * step;
        // Sine wave modulated by volume
        const y = centerY + Math.sin(i * 0.5 + phase) * amplitude * Math.sin(i * Math.PI / bars);
        ctx.lineTo(x, y);
      }

      ctx.strokeStyle = `rgba(56, 189, 248, ${Math.min(1, volume * 5 + 0.5)})`; // Sky 400
      ctx.lineWidth = 4;
      ctx.stroke();

      // Mirror for symmetry
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      for (let i = 0; i <= bars; i++) {
        const x = i * step;
        const y = centerY - Math.sin(i * 0.5 + phase) * amplitude * Math.sin(i * Math.PI / bars);
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(168, 85, 247, ${Math.min(1, volume * 5 + 0.5)})`; // Purple 500
      ctx.lineWidth = 4;
      ctx.stroke();

      phase += 0.2;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [volume, isActive]);

  return (
    <canvas 
      ref={canvasRef} 
      width={600} 
      height={300} 
      className="w-full h-64 rounded-xl bg-slate-900/50 backdrop-blur-sm border border-slate-800 shadow-inner"
    />
  );
};

export default Visualizer;
