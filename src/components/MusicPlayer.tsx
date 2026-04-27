import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music, ListMusic } from 'lucide-react';
import { Track } from '../types';
import { TRACKS } from '../constants';

interface MusicPlayerProps {
  currentTrackIndex: number;
  onTrackChange: (index: number) => void;
  onPlayPause: (playing: boolean) => void;
}

export default function MusicPlayer({ currentTrackIndex, onTrackChange, onPlayPause }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
    onPlayPause(!isPlaying);
  };

  const nextTrack = () => {
    const nextIndex = (currentTrackIndex + 1) % TRACKS.length;
    onTrackChange(nextIndex);
  };

  const prevTrack = () => {
    const prevIndex = (currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
    onTrackChange(prevIndex);
  };

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p);
    }
  };

  return (
    <div className="w-full max-w-[400px] flex flex-col gap-6 p-8 bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden">
      <audio
        ref={audioRef}
        src={currentTrack.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />

      <div className="flex gap-6 items-center">
        <motion.div 
          key={currentTrack.id}
          initial={{ rotate: -10, scale: 0.9, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          className="w-24 h-24 rounded-xl overflow-hidden shadow-2xl border-2 border-white/10 flex-shrink-0"
          style={{ boxShadow: `0 10px 30px ${currentTrack.color}44` }}
        >
          <img src={currentTrack.coverUrl} className="w-full h-full object-cover" alt={currentTrack.title} />
        </motion.div>
        
        <div className="flex flex-col min-w-0">
          <motion.h3 
            key={currentTrack.title}
            initial={{ y: 5, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-lg font-bold text-white truncate"
          >
            {currentTrack.title}
          </motion.h3>
          <motion.p 
            key={currentTrack.artist}
            initial={{ y: 5, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-sm text-slate-400 font-medium"
          >
            {currentTrack.artist}
          </motion.p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
          <motion.div 
            className="h-full"
            style={{ backgroundColor: currentTrack.color, width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
          <span>{audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}</span>
          <span>{audioRef.current ? formatTime(audioRef.current.duration) : '0:00'}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button 
          onClick={() => setShowPlaylist(!showPlaylist)}
          className="p-2 text-slate-400 hover:text-white transition-colors"
        >
          <ListMusic size={20} />
        </button>
        
        <div className="flex items-center gap-4">
          <button onClick={prevTrack} className="p-2 text-white/70 hover:text-white transition-colors">
            <SkipBack size={24} />
          </button>
          <button 
            onClick={togglePlay}
            className="w-14 h-14 rounded-full flex items-center justify-center text-slate-950 transition-all hover:scale-110 active:scale-95"
            style={{ backgroundColor: currentTrack.color, boxShadow: `0 0 20px ${currentTrack.color}88` }}
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          <button onClick={nextTrack} className="p-2 text-white/70 hover:text-white transition-colors">
            <SkipForward size={24} />
          </button>
        </div>

        <button className="p-2 text-slate-400 hover:text-white transition-colors">
          <Volume2 size={20} />
        </button>
      </div>

      <AnimatePresence>
        {showPlaylist && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-0 bg-slate-950 z-20 p-6 flex flex-col gap-4"
          >
            <div className="flex justify-between items-center border-bottom border-white/5 pb-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Up Next</h4>
              <button onClick={() => setShowPlaylist(false)} className="text-[10px] text-slate-500 hover:text-white">CLOSE</button>
            </div>
            <div className="flex flex-col gap-2 overflow-y-auto">
              {TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  onClick={() => {
                    onTrackChange(idx);
                    setShowPlaylist(false);
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${idx === currentTrackIndex ? 'bg-white/10' : 'hover:bg-white/5'}`}
                >
                  <img src={track.coverUrl} className="w-10 h-10 rounded-lg" alt="" />
                  <div className="flex flex-col items-start truncate">
                    <span className={`text-sm font-bold truncate ${idx === currentTrackIndex ? 'text-white' : 'text-slate-300'}`}>{track.title}</span>
                    <span className="text-xs text-slate-500">{track.artist}</span>
                  </div>
                  {idx === currentTrackIndex && isPlaying && (
                    <div className="ml-auto flex gap-1 items-end h-3">
                      <motion.div animate={{ height: [4, 12, 6] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-cyan-400 rounded-full" />
                      <motion.div animate={{ height: [8, 4, 10] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-0.5 bg-cyan-400 rounded-full" />
                      <motion.div animate={{ height: [2, 10, 4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-cyan-400 rounded-full" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function formatTime(time: number) {
  if (isNaN(time)) return '0:00';
  const mins = Math.floor(time / 60);
  const secs = Math.floor(time % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
