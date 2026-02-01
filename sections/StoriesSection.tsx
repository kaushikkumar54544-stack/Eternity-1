
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, MoreHorizontal, Play as PlayIcon } from 'lucide-react';
import { Story } from '../types';

const StoriesSection: React.FC<{ stories: Story[] }> = ({ stories }) => {
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let timer: any;
    if (activeStoryIdx !== null) {
      setProgress(0);
      const currentStory = stories[activeStoryIdx];
      
      if (currentStory.type === 'video') {
        // Video manages progress via onTimeUpdate
      } else {
        timer = setInterval(() => {
          setProgress(prev => {
            if (prev >= 100) { handleNext(); return 0; }
            return prev + 1.2;
          });
        }, 100);
      }
    }
    return () => clearInterval(timer);
  }, [activeStoryIdx]);

  const handleNext = () => {
    if (activeStoryIdx !== null) {
      if (activeStoryIdx < stories.length - 1) setActiveStoryIdx(activeStoryIdx + 1);
      else setActiveStoryIdx(null);
    }
  };

  const handlePrev = () => {
    if (activeStoryIdx !== null) {
      if (activeStoryIdx > 0) setActiveStoryIdx(activeStoryIdx - 1);
      else setProgress(0);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-serif font-bold text-zinc-100 mb-6 uppercase tracking-wider">Status Vault</h2>
      <div className="grid grid-cols-2 gap-5">
        {stories.map((story, idx) => (
          <motion.div key={story.id} whileTap={{ scale: 0.96 }} onClick={() => setActiveStoryIdx(idx)} className="aspect-[9/16] relative rounded-[2.5rem] overflow-hidden cursor-pointer border-2 border-[#d4af37]/20 shadow-2xl">
            {story.type === 'image' ? (
              <img src={story.content} className="w-full h-full object-cover" />
            ) : story.type === 'video' ? (
              <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                 <PlayIcon size={32} className="text-[#d4af37]/50" />
              </div>
            ) : (
              <div className={`w-full h-full flex items-center justify-center p-8 text-center ${story.bgColor || 'bg-zinc-900'}`}><p className="text-[11px] font-serif italic text-white/80 line-clamp-3">"{story.content}"</p></div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent"></div>
            <div className="absolute bottom-5 left-5 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full border-2 border-[#d4af37] p-[2px] shadow-lg"><img src={`https://picsum.photos/seed/${story.user}/100`} className="w-full h-full rounded-full object-cover" /></div>
              <p className="text-[10px] font-bold text-white uppercase tracking-widest">{story.user}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {activeStoryIdx !== null && (
          <motion.div initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-0 z-[110] bg-black flex flex-col">
            <div className="absolute top-5 left-5 right-5 flex space-x-2 z-[120]">
              {stories.map((_, i) => (
                <div key={i} className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#d4af37] transition-all duration-300" style={{ width: i < activeStoryIdx ? '100%' : i === activeStoryIdx ? `${progress}%` : '0%' }} />
                </div>
              ))}
            </div>
            
            <div className="absolute top-10 left-6 right-6 flex items-center justify-between z-[120]">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full border-2 border-white/20 p-[2px]"><img src={`https://picsum.photos/seed/${stories[activeStoryIdx].user}/100`} className="w-full h-full rounded-full" /></div>
                <div>
                   <h4 className="text-xs font-bold text-white uppercase tracking-widest">{stories[activeStoryIdx].user}</h4>
                   <p className="text-[8px] text-zinc-400 uppercase tracking-widest">{stories[activeStoryIdx].time}</p>
                </div>
              </div>
              <button onClick={() => setActiveStoryIdx(null)} className="p-2 glass rounded-full"><X className="text-white" size={28} /></button>
            </div>

            <div className="flex-1 flex items-center justify-center relative bg-black">
              <div className="absolute inset-0 flex z-[125]"><div className="w-1/2 h-full" onClick={handlePrev}></div><div className="w-1/2 h-full" onClick={handleNext}></div></div>
              
              {stories[activeStoryIdx].type === 'image' ? (
                <img src={stories[activeStoryIdx].content} className="w-full h-full object-contain" />
              ) : stories[activeStoryIdx].type === 'video' ? (
                <video 
                  ref={videoRef} 
                  src={stories[activeStoryIdx].content} 
                  autoPlay 
                  playsInline
                  onTimeUpdate={() => setProgress((videoRef.current?.currentTime || 0) / (videoRef.current?.duration || 1) * 100)}
                  onEnded={handleNext}
                  className="w-full h-full object-contain" 
                />
              ) : (
                <div className={`w-full h-full flex items-center justify-center p-14 text-center ${stories[activeStoryIdx].bgColor || 'bg-zinc-900'}`}><h3 className="text-2xl font-serif italic text-white/95 leading-relaxed">{stories[activeStoryIdx].content}</h3></div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StoriesSection;
