
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageIcon, Play, Plus, Trash2, X, Camera, LogOut, FileCheck, ShieldCheck, PenTool, Gamepad2, Sparkles, UserCog, History, Key } from 'lucide-react';
import { GalleryItem, Story, Shayari, Quiz, UserProfile } from '../types';

interface AdminPanelProps {
  onClose: () => void;
  gallery: GalleryItem[]; setGallery: React.Dispatch<React.SetStateAction<GalleryItem[]>>;
  stories: Story[]; setStories: React.Dispatch<React.SetStateAction<Story[]>>;
  shayaris: Shayari[]; setShayaris: React.Dispatch<React.SetStateAction<Shayari[]>>;
  quizzes: Quiz[]; setQuizzes: React.Dispatch<React.SetStateAction<Quiz[]>>;
  profiles: Record<string, UserProfile>; setProfiles: React.Dispatch<React.SetStateAction<Record<string, UserProfile>>>;
  onWipeMessages: () => void;
}

// Compression utility for the vault
const optimizeAsset = (base64Str: string, maxWidth = 1200, quality = 0.85): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
  });
};

const AdminPanel: React.FC<AdminPanelProps> = ({ onClose, gallery, setGallery, stories, setStories, shayaris, setShayaris, quizzes, setQuizzes, profiles, setProfiles, onWipeMessages }) => {
  const [tab, setTab] = useState<'vault' | 'stories' | 'shayari' | 'quiz' | 'users'>('vault');
  const [showAdd, setShowAdd] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [form, setForm] = useState<any>({ title: '', desc: '', media: '', type: 'image', content: '', author: 'Kanishk', q: '', o: ['', '', '', ''], a: 0 });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      const r = new FileReader();
      r.onload = async ev => {
        let media = ev.target?.result as string;
        const type = file.type.startsWith('video/') ? 'video' : 'image';
        
        // If it's an image, optimize it so high-res uploads work without crashing storage
        if (type === 'image') {
          media = await optimizeAsset(media);
        }
        
        setForm({ ...form, media, type });
        setIsProcessing(false);
      };
      r.readAsDataURL(file);
    }
  };

  const commitEntry = () => {
    const id = Date.now().toString();
    if (tab === 'vault') {
      if (!form.media) return alert("Binary Required.");
      setGallery(prev => [...prev, { id, url: form.media, title: form.title || 'Archive Entry', description: form.desc, createdAt: Date.now() }]);
    } else if (tab === 'stories') {
      if (!form.media) return alert("Asset Required.");
      setStories(prev => [...prev, { id, type: form.type, content: form.media, user: 'Kanishk', time: 'Just Now', createdAt: Date.now() }]);
    } else if (tab === 'shayari') {
      if (!form.content) return alert("Poem required.");
      setShayaris(prev => [...prev, { id, content: form.content, author: form.author }]);
    } else if (tab === 'quiz') {
      if (!form.q) return alert("Logic required.");
      setQuizzes(prev => [...prev, { id, question: form.q, options: form.o, correctIndex: form.a }]);
    }
    setShowAdd(false);
    resetForm();
  };

  const resetForm = () => setForm({ title: '', desc: '', media: '', type: 'image', content: '', author: 'Kanishk', q: '', o: ['', '', '', ''], a: 0 });

  const deleteItem = (id: string) => {
    if (window.confirm("Purge asset forever?")) {
      if (tab === 'vault') setGallery(prev => prev.filter(i => i.id !== id));
      if (tab === 'stories') setStories(prev => prev.filter(i => i.id !== id));
      if (tab === 'shayari') setShayaris(prev => prev.filter(i => i.id !== id));
      if (tab === 'quiz') setQuizzes(prev => prev.filter(i => i.id !== id));
    }
  };

  const updatePin = (role: 'Anjali' | 'Kanishk', newPin: string) => {
    if (newPin.length !== 4) return alert("PIN must be 4 digits.");
    setProfiles(prev => ({ ...prev, [role]: { ...prev[role], pin: newPin } }));
    alert(`Access updated for ${role}.`);
  };

  return (
    <div className="h-full bg-[#050505] flex flex-col font-serif">
      <div className="p-10 glass border-b border-white/5 flex items-center justify-between z-10">
        <div className="flex items-center gap-5">
          <ShieldCheck size={32} className="text-[#d4af37]" />
          <div>
            <h2 className="text-2xl font-bold text-[#d4af37] tracking-[0.2em] uppercase">Guardian Hub</h2>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Authorized Operations</p>
          </div>
        </div>
        <button onClick={onClose} className="p-4 glass rounded-3xl text-rose-500 active:scale-90 transition-transform"><LogOut size={26}/></button>
      </div>

      <div className="flex p-5 gap-3 border-b border-white/5 overflow-x-auto scrollbar-hide">
        {[
          { id: 'vault', icon: ImageIcon },
          { id: 'stories', icon: Play },
          { id: 'shayari', icon: PenTool },
          { id: 'quiz', icon: Gamepad2 },
          { id: 'users', icon: UserCog }
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)} 
            className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${tab === t.id ? 'bg-[#d4af37] text-black shadow-xl scale-110' : 'glass text-zinc-600'}`}>
            <t.icon size={18} /> {t.id}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-10 pb-32 scrollbar-hide">
        {tab === 'users' ? (
          <div className="space-y-10">
            <div className="glass p-8 rounded-[3rem] border border-white/5 space-y-8">
              <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-3"><Key size={18} className="text-[#d4af37]"/> Access Management</h3>
              <div className="space-y-6">
                {['Anjali', 'Kanishk'].map(role => (
                  <div key={role} className="flex flex-col gap-3">
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600 ml-4">{role} Identity</p>
                    <div className="flex gap-4">
                      <input type="text" placeholder="New PIN" maxLength={4} className="flex-1 bg-black/40 border border-white/5 rounded-2xl p-5 text-sm text-[#d4af37] font-bold tracking-[0.5em] outline-none" onBlur={(e) => { if(e.target.value) updatePin(role as any, e.target.value); }} />
                      <div className="glass px-6 rounded-2xl flex items-center justify-center font-bold text-[#d4af37]">{profiles[role].pin}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass p-8 rounded-[3rem] border border-rose-500/10 space-y-6">
              <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest flex items-center gap-3"><History size={18}/> Global Wipe</h3>
              <p className="text-[10px] text-zinc-500 font-bold">Instantly erase all message history. Highly destructive.</p>
              <button onClick={onWipeMessages} className="w-full py-5 bg-rose-600/20 border border-rose-600/40 text-rose-500 rounded-2xl font-black uppercase tracking-widest text-[10px] active:bg-rose-600 active:text-white transition-all">Clear All Conversations</button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-3"><Sparkles size={18} className="text-[#d4af37]"/> {tab} Matrix</h3>
              <button onClick={() => setShowAdd(true)} className="px-7 py-4 bg-[#d4af37] text-black rounded-3xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 shadow-2xl active:scale-95 transition-transform"><Plus size={20}/><span>Append</span></button>
            </div>
            <div className="space-y-6">
              {(tab === 'vault' ? gallery : tab === 'stories' ? stories : tab === 'shayari' ? shayaris : quizzes).map((item: any) => (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={item.id} className="glass p-6 rounded-[2.5rem] border border-white/5 flex items-center justify-between group hover:border-[#d4af37]/30 transition-all duration-500">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/10 bg-zinc-900 flex items-center justify-center">
                      {(tab === 'vault' || tab === 'stories') ? (
                        item.type === 'video' ? <Play size={24} className="text-[#d4af37]"/> : <img src={item.url || item.content} className="w-full h-full object-cover"/>
                      ) : <PenTool size={24} className="text-[#d4af37]" />}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white uppercase tracking-wider truncate max-w-[150px]">{item.title || item.question || item.content?.slice(0, 15) + '...'}</p>
                      <p className="text-[9px] text-zinc-600 font-black uppercase">REF: {item.id.slice(-6)}</p>
                    </div>
                  </div>
                  <button onClick={() => deleteItem(item.id)} className="w-12 h-12 rounded-full glass flex items-center justify-center text-rose-500 hover:bg-rose-500 active:scale-90 transition-all opacity-0 group-hover:opacity-100"><Trash2 size={22}/></button>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="fixed inset-0 z-[500] bg-[#020202] p-12 flex flex-col gap-10 font-serif">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold text-[#d4af37] tracking-widest uppercase">Asset Intake</h2>
              <button onClick={() => setShowAdd(false)} className="p-4 glass rounded-full"><X size={32}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-10 scrollbar-hide">
              {(tab === 'vault' || tab === 'stories') ? (
                <>
                  <div onClick={() => fileRef.current?.click()} className="w-full aspect-video glass rounded-[3.5rem] border-2 border-dashed border-[#d4af37]/30 flex flex-col items-center justify-center gap-6 cursor-pointer overflow-hidden hover:border-[#d4af37] bg-white/5 relative">
                    {form.media ? (
                      form.type === 'video' ? <Play size={60} className="text-[#d4af37]"/> : <img src={form.media} className="w-full h-full object-cover" />
                    ) : (
                      <>
                        {isProcessing ? <div className="w-12 h-12 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin" /> : <Camera size={48} className="text-[#d4af37]"/>}
                        <p className="text-[11px] uppercase font-black text-zinc-500 tracking-widest text-center px-6">Select High-Resolution Stream<br/>(Auto-Optimized)</p>
                      </>
                    )}
                  </div>
                  <input type="file" ref={fileRef} className="hidden" accept="image/*,video/*" onChange={handleFile} />
                  {tab === 'vault' && (
                    <div className="space-y-6">
                      <input type="text" placeholder="Subject Name" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full bg-zinc-900 border border-white/5 rounded-3xl p-6 text-sm outline-none focus:border-[#d4af37]/40 font-bold" />
                      <textarea placeholder="Archive Context..." value={form.desc} onChange={e => setForm({...form, desc: e.target.value})} className="w-full bg-zinc-900 border border-white/5 rounded-3xl p-6 text-sm h-40 outline-none focus:border-[#d4af37]/40 resize-none font-medium leading-relaxed" />
                    </div>
                  )}
                </>
              ) : tab === 'shayari' ? (
                <div className="space-y-8">
                  <textarea placeholder="Compose Verse..." value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="w-full bg-zinc-900 border border-white/5 rounded-[3rem] p-10 text-xl font-serif italic h-72 outline-none focus:border-[#d4af37]/40 leading-relaxed" />
                  <input type="text" placeholder="Author Identity" value={form.author} onChange={e => setForm({...form, author: e.target.value})} className="w-full bg-zinc-900 border border-white/5 rounded-2xl p-6 text-sm outline-none font-bold" />
                </div>
              ) : (
                <div className="space-y-8">
                  <input type="text" placeholder="Logic Query" value={form.q} onChange={e => setForm({...form, q: e.target.value})} className="w-full bg-zinc-900 border border-white/5 rounded-3xl p-6 text-sm font-bold" />
                  <div className="grid gap-4">
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} className="flex gap-4">
                        <input type="text" placeholder={`Option ${i+1}`} value={form.o[i]} onChange={e => {
                          const newO = [...form.o]; newO[i] = e.target.value; setForm({...form, o: newO});
                        }} className="flex-1 bg-zinc-900 border border-white/5 rounded-2xl p-5 text-sm outline-none" />
                        <button onClick={() => setForm({...form, a: i})} className={`w-14 rounded-2xl border transition-all ${form.a === i ? 'bg-[#d4af37] border-white shadow-xl' : 'glass border-white/10 opacity-30'}`}/>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button onClick={commitEntry} className="w-full py-8 bg-[#d4af37] text-black rounded-[2.5rem] font-black uppercase tracking-[0.4em] shadow-[0_0_80px_rgba(212,175,55,0.2)] active:scale-95 transition-transform flex items-center justify-center gap-5 text-xs">
              <FileCheck size={28}/> Commit to Archive
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPanel;
