
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Share2, Heart } from 'lucide-react';
import { Shayari } from '../types';

const ShayariSection: React.FC<{ shayaris: Shayari[] }> = ({ shayaris }) => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const toggleFavorite = (id: string) => setFavorites(prev => prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]);

  return (
    <div className="p-6 pb-24">
      <h2 className="text-2xl font-serif font-bold text-zinc-100 mb-2">Soulful Shayari</h2>
      <p className="text-[10px] text-zinc-500 mb-8 uppercase tracking-[0.3em] font-medium">Timeless Collection</p>
      <div className="space-y-6">
        {shayaris.map((item, idx) => (
          <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-[2rem] p-8 relative border-l-4 border-[#d4af37]/40">
            <p className="text-lg font-serif italic text-zinc-100 leading-relaxed whitespace-pre-line mb-6">{item.content}</p>
            <div className="flex items-center justify-between mt-8 pt-4 border-t border-zinc-800/50">
              <div><span className="text-[10px] font-bold text-[#d4af37] uppercase tracking-widest">{item.author}</span></div>
              <div className="flex items-center space-x-3">
                <button onClick={() => toggleFavorite(item.id)} className={`p-2 rounded-full transition-all ${favorites.includes(item.id) ? 'bg-rose-500/10 text-rose-500' : 'text-zinc-500 hover:text-[#d4af37]'}`}><Heart size={18} fill={favorites.includes(item.id) ? 'currentColor' : 'none'} /></button>
                <button onClick={() => navigator.clipboard.writeText(item.content)} className="p-2 rounded-full text-zinc-500 hover:text-[#d4af37]"><Copy size={18} /></button>
                <button className="p-2 rounded-full text-zinc-500 hover:text-[#d4af37]"><Share2 size={18} /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ShayariSection;
