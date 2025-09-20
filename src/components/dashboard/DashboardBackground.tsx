/**
 * DashboardBackground.tsx
 * 
 * Purpose: Handles all the sci-fi background visual effects for the dashboard
 * - Realistic green sci-fi atmosphere with gradients
 * - Subtle circuit board patterns
 * - Slow-moving energy streams
 * - Floating data nodes with animations
 * - Subtle scanning lines
 * - Ambient glow zones
 * 
 * This component is purely visual and doesn't affect functionality
 */

import React from 'react';
import { motion } from 'framer-motion';

function DashboardBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base gradient atmosphere */}
      <div 
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 30% 20%, rgba(34, 197, 94, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 70% 80%, rgba(16, 185, 129, 0.12) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(5, 150, 105, 0.08) 0%, transparent 70%),
            linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(0, 0, 0, 1) 100%)
          `
        }}
      />

      {/* Subtle circuit board pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(34, 197, 94, 0.3) 1px, transparent 1px),
            linear-gradient(rgba(34, 197, 94, 0.3) 1px, transparent 1px),
            linear-gradient(45deg, rgba(16, 185, 129, 0.2) 1px, transparent 1px),
            linear-gradient(-45deg, rgba(16, 185, 129, 0.2) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px, 80px 80px, 40px 40px, 40px 40px'
        }}
      />

      {/* Subtle scanning lines */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(90deg, 
            transparent 0%,
            rgba(34, 197, 94, 0.1) 50%,
            transparent 100%
          )`,
          width: '200%',
          height: '100%'
        }}
        animate={{
          x: ['-100%', '100%']
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      {/* Ambient glow zones */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
        style={{
          background: `radial-gradient(circle, 
            rgba(34, 197, 94, 0.08) 0%,
            rgba(34, 197, 94, 0.04) 50%,
            transparent 100%
          )`,
          filter: 'blur(40px)'
        }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.6, 1, 0.6]
        }}
        transition={{
          duration: 8,
          repeat: Infinity
        }}
      />

      <motion.div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
        style={{
          background: `radial-gradient(circle, 
            rgba(16, 185, 129, 0.06) 0%,
            rgba(16, 185, 129, 0.03) 50%,
            transparent 100%
          )`,
          filter: 'blur(30px)'
        }}
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.4, 0.8, 0.4]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          delay: 2
        }}
      />
    </div>
  );
}

export default DashboardBackground;