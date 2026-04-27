import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, Play, Pause } from 'lucide-react';
import { GRID_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION, GAME_SPEED } from '../constants';
import { Point, Direction, GameState } from '../types';

interface SnakeGameProps {
  accentColor: string;
}

export default function SnakeGame({ accentColor }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    highScore: parseInt(localStorage.getItem('snake-high-score') || '0'),
    isGameOver: false,
    isPaused: true,
  });

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food spawned on snake
      const onSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setGameState(prev => ({ ...prev, score: 0, isGameOver: false, isPaused: false }));
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
        case ' ': setGameState(prev => ({ ...prev, isPaused: !prev.isPaused })); break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  useEffect(() => {
    if (gameState.isGameOver || gameState.isPaused) return;

    const moveSnake = () => {
      const head = { ...snake[0] };
      switch (direction) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
      }

      // Check wall collisions
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameState(prev => ({ ...prev, isGameOver: true }));
        return;
      }

      // Check self collision
      if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameState(prev => ({ ...prev, isGameOver: true }));
        return;
      }

      const newSnake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        const newScore = gameState.score + 10;
        setGameState(prev => {
          const newHighScore = Math.max(prev.highScore, newScore);
          localStorage.setItem('snake-high-score', newHighScore.toString());
          return { ...prev, score: newScore, highScore: newHighScore };
        });
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }
      setSnake(newSnake);
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [snake, direction, food, gameState.isGameOver, gameState.isPaused, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? accentColor : `${accentColor}88`; // Semi-transparent for body
      ctx.shadowBlur = isHead ? 15 : 5;
      ctx.shadowColor = accentColor;
      
      const x = segment.x * cellSize + 2;
      const y = segment.y * cellSize + 2;
      const size = cellSize - 4;
      
      ctx.beginPath();
      ctx.roundRect(x, y, size, size, isHead ? 6 : 4);
      ctx.fill();
    });

    // Draw food
    ctx.fillStyle = '#f43f5e'; // rose-500
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#f43f5e';
    ctx.beginPath();
    const centerX = food.x * cellSize + cellSize / 2;
    const centerY = food.y * cellSize + cellSize / 2;
    ctx.arc(centerX, centerY, cellSize / 3, 0, Math.PI * 2);
    ctx.fill();

    // Reset shadow
    ctx.shadowBlur = 0;
  }, [snake, food, accentColor]);

  return (
    <div className="relative flex flex-col items-center gap-6 p-8 bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
      <div className="flex justify-between w-full max-w-[400px]">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-mono">Current Score</span>
          <span className="text-2xl font-bold text-white font-mono">{gameState.score}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-mono flex items-center gap-1">
            <Trophy size={10} /> High Score
          </span>
          <span className="text-2xl font-bold text-white font-mono">{gameState.highScore}</span>
        </div>
      </div>

      <div className="relative group">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="rounded-lg border-2 border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.5)] transition-colors duration-500"
          style={{ borderColor: `${accentColor}33` }}
        />
        
        <AnimatePresence>
          {(gameState.isPaused || gameState.isGameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm rounded-lg flex flex-col items-center justify-center gap-4 z-10"
            >
              {gameState.isGameOver ? (
                <>
                  <h2 className="text-4xl font-black text-rose-500 uppercase tracking-tighter">System Failure</h2>
                  <p className="text-slate-400 mb-2">Final Score: {gameState.score}</p>
                  <button
                    onClick={resetGame}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-slate-950 rounded-full font-bold hover:scale-105 transition-transform"
                  >
                    <RefreshCw size={20} /> Reboot Game
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Paused</h2>
                  <button
                    onClick={() => setGameState(prev => ({ ...prev, isPaused: false }))}
                    className="flex items-center gap-2 px-8 py-3 bg-white text-slate-950 rounded-full font-bold hover:scale-105 transition-transform"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Play size={20} /> Resume
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-medium">
        Use Arrows to Navigate • Space to Pause
      </div>
    </div>
  );
}
