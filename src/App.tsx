/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { TRACKS } from './constants';

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentTrack = TRACKS[currentTrackIndex];

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center p-4 md:p-8 font-sans selection:bg-cyan-500/30 overflow-hidden relative">
      {/* Dynamic background glow */}
      <div 
        className="fixed inset-0 transition-colors duration-1000 opacity-20 pointer-events-none"
        style={{ 
          background: `radial-gradient(circle at 50% 50%, ${currentTrack.color} 0%, transparent 70%)` 
        }}
      />
      
      {/* Decorative pulse element */}
      <motion.div
        animate={isPlaying ? {
          scale: [1, 1.05, 1],
          opacity: [0.1, 0.2, 0.1]
        } : {}}
        transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
        className="fixed inset-0 pointer-events-none border-[10vw] border-transparent"
        style={{ borderImage: `linear-gradient(to right, ${currentTrack.color}, transparent) 1` }}
      />

      <div className="z-10 flex flex-col xl:flex-row items-center gap-12 max-w-7xl w-full">
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex flex-col gap-6 w-full lg:w-auto"
        >
          <div className="space-y-1">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic leading-none">
              Neon <span className="text-transparent border-t border-b border-white px-2">Rhythm</span>
            </h1>
            <p className="text-slate-500 font-mono text-xs tracking-widest uppercase ml-1">
              Pulse Protocol v2.0 // Snake Edition
            </p>
          </div>

          <MusicPlayer 
            currentTrackIndex={currentTrackIndex}
            onTrackChange={setCurrentTrackIndex}
            onPlayPause={setIsPlaying}
          />
        </motion.div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex-grow flex justify-center"
        >
          <SnakeGame accentColor={currentTrack.color} />
        </motion.div>

        {/* Side Info / Stats pane */}
        <motion.div 
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="hidden xl:flex flex-col gap-8 w-64"
        >
          <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex flex-col gap-4">
            <h4 className="text-[10px] font-bold tracking-[0.2em] text-cyan-400 uppercase">System Status</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Audio Sync</span>
                <span className="text-xs font-mono text-green-400">ACTIVE</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Frame Loop</span>
                <span className="text-xs font-mono text-green-400">60 FPS</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Encryption</span>
                <span className="text-xs font-mono text-slate-400">AES-256</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              The grid reacts to the audio frequency. Each fruit consumed increases the neural link speed. Maintain velocity.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Floating particles or visualizer elements could go here */}
      <footer className="mt-12 text-[10px] font-mono tracking-widest text-slate-600 uppercase">
        © 2026 CYBER_CORE_REALITIES // NO SIGNAL
      </footer>
    </div>
  );
}

