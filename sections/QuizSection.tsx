
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, RotateCcw, XCircle, Gamepad2 } from 'lucide-react';
// Import the Quiz type to define component props
import { Quiz } from '../types';

// Define the interface for the component props
interface QuizSectionProps {
  quizzes: Quiz[];
}

// Update component signature to accept quizzes prop
const QuizSection: React.FC<QuizSectionProps> = ({ quizzes }) => {
  const [idx, setIdx] = useState(0);
  const [ans, setAns] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'failed' | 'finished'>('playing');

  // Use the passed quizzes if available, mapping them to the expected format, or use default data
  const data = quizzes && quizzes.length > 0 ? quizzes.map(q => ({
    q: q.question,
    o: q.options,
    a: q.correctIndex
  })) : [
    { q: "What is the premium color of Eternity?", o: ["Crimson", "Sapphire", "Gold", "Emerald"], a: 2 },
    { q: "Who created this Private Link?", o: ["Anjali", "Admin", "Kanishk", "Spirit"], a: 2 },
    { q: "What defines Eternity?", o: ["Time", "Love", "The Legacy", "Silence"], a: 2 }
  ];

  const handleOpt = (o: number) => {
    setAns(o);
    if (o === data[idx].a) {
      setScore(s => s + 1);
      setTimeout(() => {
        if (idx < data.length - 1) { setIdx(idx + 1); setAns(null); }
        else setStatus('finished');
      }, 1000);
    } else {
      setTimeout(() => setStatus('failed'), 800);
    }
  };

  const reset = () => { setIdx(0); setAns(null); setScore(0); setStatus('playing'); };

  return (
    <div className="p-10 h-full flex flex-col font-serif">
      <div className="flex items-center justify-between mb-12">
        <h2 className="text-2xl font-bold text-white tracking-widest uppercase">Mind Vault</h2>
        <div className="glass px-4 py-2 rounded-2xl text-[#d4af37] font-bold text-lg">{score}</div>
      </div>

      <AnimatePresence mode="wait">
        {status === 'playing' ? (
          <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10">
            <div className="glass p-10 rounded-[3rem] border border-[#d4af37]/10 text-center shadow-2xl h-48 flex items-center justify-center">
              <h3 className="text-xl italic text-white/90 leading-relaxed">"{data[idx].q}"</h3>
            </div>
            <div className="grid gap-4">
              {data[idx].o.map((opt, i) => (
                <button key={i} onClick={() => handleOpt(i)} className={`w-full py-6 rounded-3xl border transition-all font-bold text-sm tracking-widest uppercase
                  ${ans === i ? (i === data[idx].a ? 'bg-green-600/20 border-green-500 text-green-500' : 'bg-rose-600/20 border-rose-500 text-rose-500') : 'glass border-white/5 text-zinc-400'}`}>
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        ) : status === 'failed' ? (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex-1 flex flex-col items-center justify-center text-center gap-8">
            <XCircle size={80} className="text-rose-600" />
            <h2 className="text-3xl font-bold text-rose-500 uppercase tracking-widest">Entry Denied</h2>
            <p className="text-zinc-500 text-sm tracking-widest">Eternity demands perfect synergy.</p>
            <button onClick={reset} className="w-full py-6 glass border border-zinc-800 text-white rounded-3xl font-bold uppercase tracking-widest flex items-center justify-center gap-3">
              <RotateCcw size={20}/> <span>Initiate Re-entry</span>
            </button>
          </motion.div>
        ) : (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex-1 flex flex-col items-center justify-center text-center gap-8">
            <Trophy size={80} className="text-[#d4af37] animate-bounce" />
            <h2 className="text-4xl font-bold text-[#d4af37] uppercase tracking-widest">Vault Unlocked</h2>
            <p className="text-zinc-500 tracking-[0.3em] uppercase text-xs">Legacy synchronized successfully.</p>
            <button onClick={reset} className="w-full py-6 bg-[#d4af37] text-black rounded-3xl font-bold uppercase tracking-widest">Restart Session</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizSection;
