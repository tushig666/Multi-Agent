
"use client";

import { motion } from "framer-motion";

export const GridBackground = () => {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px]" 
      />
      <div 
        className="absolute inset-0 bg-[radial-gradient(circle_800px_at_50%_50%,#2494D910,transparent)]" 
      />
      <motion.div
        animate={{
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#4DF4F405,transparent_50%)]"
      />
    </div>
  );
};
