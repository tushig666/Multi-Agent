
"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export const GridBackground = () => {
  const [dots, setDots] = useState<{ x: number; y: number; delay: number; duration: number }[]>([]);

  useEffect(() => {
    // Generate scattered "data pulse" dots on client only to avoid hydration mismatch
    const newDots = Array.from({ length: 45 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 10,
      duration: Math.random() * 4 + 3,
    }));
    setDots(newDots);
  }, []);

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
      {/* Primary Grid System */}
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px]" 
      />
      
      {/* Deep Atmospheric Glow */}
      <div 
        className="absolute inset-0 bg-[radial-gradient(circle_800px_at_50%_50%,#2494D912,transparent)]" 
      />
      
      {/* Animated Secondary Pulse Overlay */}
      <motion.div
        animate={{
          opacity: [0.05, 0.15, 0.05],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#4DF4F408,transparent_60%)]"
      />

      {/* Blue "On/Off" Data Pulse Dots */}
      <div className="absolute inset-0 overflow-hidden">
        {dots.map((dot, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ 
              opacity: [0, 0.5, 0],
              scale: [0.5, 1.2, 0.5],
            }}
            transition={{
              duration: dot.duration,
              repeat: Infinity,
              delay: dot.delay,
              ease: "easeInOut"
            }}
            style={{
              position: 'absolute',
              left: `${dot.x}%`,
              top: `${dot.y}%`,
              width: '2px',
              height: '2px',
              backgroundColor: '#4DF4F4',
              borderRadius: '50%',
              boxShadow: '0 0 10px #4DF4F4, 0 0 20px #2494D9',
            }}
          />
        ))}
      </div>

      {/* Subtle Noise Texture */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none bg-[url('https://picsum.photos/seed/noise/100/100')] bg-repeat" />
    </div>
  );
};
