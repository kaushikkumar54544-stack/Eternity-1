
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X, Download, Share2, Heart } from 'lucide-react';
import { GalleryItem } from '../types';

const GallerySection: React.FC<{ items: GalleryItem[] }> = ({ items }) => {
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [likes, setLikes] = useState<Record<string, boolean>>({});

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSave = async (item: GalleryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(item.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Eternity_Vault_${item.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      // Fallback for direct browser links
      window.open(item.url, '_blank');
    }
  };

  const handleShare = (item: GalleryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({ title: item.title, text: item.description, url: item.url }).catch(console.error);
    } else {
      navigator.clipboard.writeText(item.url);
      alert("Legacy link copied to clipboard");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-serif font-bold text-zinc-100 mb-2 uppercase tracking-widest">The Archive</h2>
      <p className="text-[10px] text-zinc-500 mb-10 uppercase tracking-[0.4em] font-medium">Eternal Vault</p>
      
      <div className="grid grid-cols-2 gap-5">
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSelectedImage(item)}
            className={`relative group rounded-[2.5rem] overflow-hidden cursor-pointer shadow-2xl border border-white/5 ${idx % 3 === 0 ? 'row-span-2' : ''}`}
          >
            <img src={item.url} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 p-6 flex flex-col justify-end">
              <h4 className="text-[10px] font-bold text-white uppercase tracking-widest mb-1">{item.title}</h4>
              <p className="text-[8px] text-zinc-400 line-clamp-1 italic font-serif">"{item.description}"</p>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/98 backdrop-blur-3xl flex flex-col">
            <div className="flex items-center justify-between p-8">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#d4af37] tracking-widest uppercase">{selectedImage.title}</h3>
                <span className="text-[8px] text-zinc-500 uppercase tracking-widest">Binary Reference {selectedImage.id}</span>
              </div>
              <button onClick={() => setSelectedImage(null)} className="w-12 h-12 rounded-full glass flex items-center justify-center text-white active:scale-90"><X size={24} /></button>
            </div>
            
            <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
              <motion.img 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                src={selectedImage.url} 
                className="max-w-full max-h-[65vh] rounded-[2rem] shadow-[0_0_80px_rgba(212,175,55,0.1)] object-contain border-2 border-white/5" 
              />
            </div>
            
            <div className="p-10 space-y-6 text-center">
              <p className="text-zinc-400 text-sm italic font-serif leading-relaxed px-4">"{selectedImage.description}"</p>
              
              <div className="flex items-center justify-around pt-8 border-t border-white/5 mt-8">
                <button onClick={(e) => handleLike(selectedImage.id, e)} className="flex flex-col items-center space-y-3">
                  <div className={`w-14 h-14 rounded-full glass flex items-center justify-center transition-all shadow-xl ${likes[selectedImage.id] ? "bg-rose-500/10 border-rose-500/30" : ""}`}>
                    <Heart size={22} className={likes[selectedImage.id] ? "text-rose-500 fill-rose-500" : "text-zinc-400"} />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Adore</span>
                </button>
                
                <button onClick={(e) => handleSave(selectedImage, e)} className="flex flex-col items-center space-y-3">
                  <div className="w-14 h-14 rounded-full glass flex items-center justify-center shadow-xl active:scale-90">
                    <Download size={22} className="text-zinc-400" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Acquire</span>
                </button>
                
                <button onClick={(e) => handleShare(selectedImage, e)} className="flex flex-col items-center space-y-3">
                  <div className="w-14 h-14 rounded-full glass flex items-center justify-center shadow-xl active:scale-90">
                    <Share2 size={22} className="text-zinc-400" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Broadcast</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GallerySection;
