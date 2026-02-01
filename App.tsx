
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, 
  ImageIcon, 
  Play, 
  Gamepad2, 
  Lock,
  Camera,
  X,
  Phone,
  Video,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  AlertCircle,
  PhoneOff,
  BellRing,
  Settings,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { AppSection, GalleryItem, Story, Shayari, Quiz, UserProfile, Message, AppTheme } from './types';
import ChatSection from './sections/ChatSection';
import GallerySection from './sections/GallerySection';
import StoriesSection from './sections/StoriesSection';
import ShayariSection from './sections/ShayariSection';
import QuizSection from './sections/QuizSection';
import AdminPanel from './admin/AdminPanel';

// Utility to compress images to prevent localStorage quota crashes
const compressImage = (base64Str: string, maxWidth = 400, quality = 0.7): Promise<string> => {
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

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.CHAT);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState(false);
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<'Anjali' | 'Kanishk' | null>(null);

  const [allProfiles, setAllProfiles] = useState<Record<string, UserProfile>>(() => {
    try {
      const saved = localStorage.getItem('eternity_profiles_v10');
      return saved ? JSON.parse(saved) : {
        Anjali: { name: 'Anjali', status: 'Eternal Soul', avatar: 'https://picsum.photos/seed/anjali/200', role: 'Anjali', theme: 'gold', pin: '8855' },
        Kanishk: { name: 'Kanishk', status: 'Guardian', avatar: 'https://picsum.photos/seed/kanishk/200', role: 'Kanishk', theme: 'gold', pin: '5055' }
      };
    } catch (e) {
      return {
        Anjali: { name: 'Anjali', status: 'Eternal Soul', avatar: 'https://picsum.photos/seed/anjali/200', role: 'Anjali', theme: 'gold', pin: '8855' },
        Kanishk: { name: 'Kanishk', status: 'Guardian', avatar: 'https://picsum.photos/seed/kanishk/200', role: 'Kanishk', theme: 'gold', pin: '5055' }
      };
    }
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('eternity_msgs_v10');
    return saved ? JSON.parse(saved) : [];
  });
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    const saved = localStorage.getItem('eternity_vault_v10');
    return saved ? JSON.parse(saved) : [];
  });
  const [stories, setStories] = useState<Story[]>(() => {
    const saved = localStorage.getItem('eternity_stories_v10');
    return saved ? JSON.parse(saved) : [];
  });
  const [shayaris, setShayaris] = useState<Shayari[]>(() => {
    const saved = localStorage.getItem('eternity_shayari_v10');
    return saved ? JSON.parse(saved) : [];
  });
  const [quizzes, setQuizzes] = useState<Quiz[]>(() => {
    const saved = localStorage.getItem('eternity_quiz_v10');
    return saved ? JSON.parse(saved) : [];
  });

  const [callState, setCallState] = useState<'idle' | 'ringing' | 'connected'>('idle');
  const [callType, setCallType] = useState<'voice' | 'video'>('voice');
  const [callDirection, setCallDirection] = useState<'in' | 'out'>('out');
  const [callDuration, setCallDuration] = useState(0);
  const callIntervalRef = useRef<any>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleSync = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        const data = JSON.parse(e.newValue);
        if (e.key === 'eternity_msgs_v10') setMessages(data);
        if (e.key === 'eternity_profiles_v10') setAllProfiles(data);
      } catch (err) {}
    };
    window.addEventListener('storage', handleSync);
    return () => window.removeEventListener('storage', handleSync);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('eternity_msgs_v10', JSON.stringify(messages));
      localStorage.setItem('eternity_profiles_v10', JSON.stringify(allProfiles));
      localStorage.setItem('eternity_vault_v10', JSON.stringify(galleryItems));
      localStorage.setItem('eternity_stories_v10', JSON.stringify(stories));
      localStorage.setItem('eternity_shayari_v10', JSON.stringify(shayaris));
      localStorage.setItem('eternity_quiz_v10', JSON.stringify(quizzes));
    } catch (e) {
      console.warn("Storage quota exceeded.");
    }
  }, [messages, allProfiles, galleryItems, stories, shayaris, quizzes]);

  const handleUnlock = () => {
    const found = (Object.values(allProfiles) as UserProfile[]).find(p => p.pin === pin);
    if (found) { setCurrentUserRole(found.role); setIsUnlocked(true); }
    else setPin('');
  };

  const handleAdminAuth = () => {
    if (adminPassword === '1122') {
      setActiveSection(AppSection.ADMIN);
      setShowAdminLogin(false);
      setIsProfileEditing(false);
      setAdminPassword('');
    } else {
      setAdminError(true);
      setTimeout(() => setAdminError(false), 2000);
    }
  };

  const startTimer = () => {
    setCallDuration(0);
    callIntervalRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
  };

  const handleStartCall = (type: 'voice' | 'video') => {
    setCallType(type);
    setCallDirection('out');
    setCallState('ringing');
  };

  const handleEndCall = () => {
    clearInterval(callIntervalRef.current);
    setCallState('idle');
    setCallDuration(0);
  };

  const themes: Record<AppTheme, string> = {
    gold: '#d4af37',
    blue: '#3b82f6',
    charcoal: '#525252',
    emerald: '#10b981'
  };

  const activeTheme = themes[allProfiles[currentUserRole || 'Kanishk'].theme];

  if (showSplash) {
    return (
      <div className="h-screen w-screen bg-[#050505] flex flex-col items-center justify-center overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="flex flex-col items-center"
        >
          <svg width="120" height="120" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <motion.path
              d="M30 20 H70 M30 50 H60 M30 80 H70 M30 20 V80"
              stroke="#d4af37"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
            <motion.circle 
              cx="50" cy="50" r="45" 
              stroke="#d4af37" 
              strokeWidth="1" 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 0.3, scale: 1 }}
              transition={{ delay: 1, duration: 1 }}
            />
          </svg>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="mt-10 text-center"
          >
            <h1 className="text-3xl font-serif font-bold tracking-[0.4em] text-white">ETERNITY</h1>
            <p className="text-[10px] text-[#d4af37] font-black tracking-[0.6em] uppercase mt-3">BY KANISHK</p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <div className="h-screen w-screen bg-[#050505] flex flex-col items-center justify-center p-10 font-serif overflow-hidden">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center space-y-12 w-full max-w-xs relative z-10">
          <div className="text-center space-y-3">
            <h1 className="text-3xl font-bold tracking-[0.3em] text-white">ETERNITY</h1>
            <div className="flex flex-col items-center gap-2">
              <p className="text-[9px] text-[#d4af37] tracking-[0.5em] uppercase font-black">BY KANISHK</p>
              <div className="w-16 h-[1px] bg-[#d4af37]/30" />
              <p className="text-[8px] text-zinc-600 tracking-[0.4em] uppercase font-black mt-1">Authentication Required</p>
            </div>
          </div>
          <div className="flex space-x-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full border border-white/10 transition-all ${pin.length > i ? 'bg-white scale-125 shadow-[0_0_15px_white]' : ''}`} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-6 w-full">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(k => (
              <button key={k} onClick={() => k === 'C' ? setPin('') : k === 'OK' ? handleUnlock() : pin.length < 4 && setPin(p => p + k)} 
                className="h-14 glass rounded-3xl text-xl font-bold text-zinc-300 active:scale-90 transition-all">
                {k}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  const user = allProfiles[currentUserRole!];
  const partner = currentUserRole === 'Anjali' ? allProfiles['Kanishk'] : allProfiles['Anjali'];

  return (
    <div className="h-screen w-screen bg-[#050505] text-zinc-100 flex flex-col max-w-md mx-auto relative overflow-hidden shadow-2xl border-x border-zinc-900" style={{ '--theme-color': activeTheme } as any}>
      <header className="pt-14 pb-5 px-8 glass sticky top-0 z-40 flex items-center justify-between border-b border-white/5">
        <div>
          <h1 className="text-xl font-serif font-bold tracking-widest uppercase" style={{ color: activeTheme }}>ETERNITY</h1>
          <p className="text-[8px] text-zinc-600 uppercase tracking-widest font-black">by Kanishk • legacy sync</p>
        </div>
        <button onClick={() => setIsProfileEditing(true)} className="w-11 h-11 rounded-full p-[1.5px] bg-zinc-800 border border-white/10 active:scale-90 transition-transform shadow-xl overflow-hidden">
          <img src={user.avatar} className="w-full h-full rounded-full object-cover" />
        </button>
      </header>

      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeSection === AppSection.CHAT && (
            <ChatSection 
              currentUser={user} partner={partner} themeColor={activeTheme}
              messages={messages} setMessages={setMessages} onStartCall={handleStartCall}
            />
          )}
          {activeSection === AppSection.GALLERY && <GallerySection items={galleryItems} />}
          {activeSection === AppSection.STORIES && <StoriesSection stories={stories} />}
          {activeSection === AppSection.SHAYARI && <ShayariSection shayaris={shayaris} />}
          {activeSection === AppSection.QUIZ && <QuizSection quizzes={quizzes} />}
          {activeSection === AppSection.ADMIN && currentUserRole === 'Kanishk' && (
            <AdminPanel 
              onClose={() => setActiveSection(AppSection.CHAT)}
              gallery={galleryItems} setGallery={setGalleryItems}
              stories={stories} setStories={setStories}
              shayaris={shayaris} setShayaris={setShayaris}
              quizzes={quizzes} setQuizzes={setQuizzes}
              profiles={allProfiles} setProfiles={setAllProfiles}
              onWipeMessages={() => { if(confirm("Erase all legacy chats?")) setMessages([]); }}
            />
          )}
        </AnimatePresence>
      </main>

      <nav className="glass border-t border-white/5 px-6 py-4 flex justify-between items-center z-50">
        {[
          { id: AppSection.CHAT, icon: MessageCircle, label: 'CHAT' },
          { id: AppSection.GALLERY, icon: ImageIcon, label: 'VAULT' },
          { id: AppSection.STORIES, icon: Play, label: 'STORY' },
          { id: AppSection.SHAYARI, icon: ShieldCheck, label: 'VERSE' },
          { id: AppSection.QUIZ, icon: Gamepad2, label: 'LOGIC' },
        ].map(item => (
          <button key={item.id} onClick={() => setActiveSection(item.id)} className={`flex flex-col items-center gap-1 transition-all ${activeSection === item.id ? 'scale-110' : 'text-zinc-600 opacity-60'}`} style={{ color: activeSection === item.id ? activeTheme : undefined }}>
            <item.icon size={20} strokeWidth={activeSection === item.id ? 2.5 : 2} />
            <span className="text-[8px] uppercase font-black tracking-widest">{item.label}</span>
          </button>
        ))}
      </nav>

      <AnimatePresence>
        {isProfileEditing && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }} className="fixed inset-0 z-[500] bg-[#020202] flex flex-col p-8 font-serif">
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-2xl font-bold uppercase tracking-widest" style={{ color: activeTheme }}>Soul Profile</h2>
              <button onClick={() => setIsProfileEditing(false)} className="p-3 glass rounded-full active:scale-90"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-12 pb-10 scrollbar-hide flex flex-col items-center">
              <div className="w-44 h-44 rounded-full border-4 border-white/10 p-1.5 shadow-2xl relative overflow-hidden group" onClick={() => document.getElementById('aura-upload')?.click()}>
                <img src={allProfiles[currentUserRole!].avatar} className="w-full h-full rounded-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="text-white" size={32}/></div>
              </div>
              <input type="file" id="aura-upload" className="hidden" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = async ev => {
                    const original = ev.target?.result as string;
                    const compressed = await compressImage(original, 500, 0.7);
                    if (currentUserRole) {
                      setAllProfiles(prev => ({
                        ...prev,
                        [currentUserRole]: { ...prev[currentUserRole], avatar: compressed }
                      }));
                    }
                  };
                  reader.readAsDataURL(file);
                }
              }} />

              <div className="w-full space-y-8">
                <div className="space-y-2 px-2">
                  <label className="text-[10px] text-zinc-600 uppercase tracking-widest font-black ml-2">Identity Label</label>
                  <input type="text" value={allProfiles[currentUserRole!].name} onChange={e => {
                    if(currentUserRole) setAllProfiles(prev => ({...prev, [currentUserRole]: {...prev[currentUserRole], name: e.target.value}}));
                  }} className="w-full bg-zinc-900 border border-white/5 rounded-2xl px-6 py-4 outline-none font-bold" />
                </div>
                <div className="space-y-3 px-2">
                  <label className="text-[10px] text-zinc-600 uppercase tracking-widest font-black ml-2">Aura Theme</label>
                  <div className="flex justify-between gap-4">
                    {Object.keys(themes).map(t => (
                      <button key={t} onClick={() => {
                        if(currentUserRole) setAllProfiles(prev => ({...prev, [currentUserRole]: {...prev[currentUserRole], theme: t as AppTheme}}));
                      }} 
                        className={`w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center ${allProfiles[currentUserRole!].theme === t ? 'border-white scale-125 shadow-2xl' : 'border-transparent opacity-40'}`} style={{ backgroundColor: themes[t as AppTheme] }}>
                        {allProfiles[currentUserRole!].theme === t && <CheckCircle2 size={18} className="text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-10 flex flex-col items-center gap-4 border-t border-white/5">
                   <p className="text-[10px] text-[#d4af37] tracking-[0.6em] uppercase font-black">ETERNITY BY KANISHK</p>
                   <p className="text-[8px] text-zinc-700 tracking-[0.2em] font-medium">VERSION 2.1.0 ARCHIVE</p>
                </div>

                {currentUserRole === 'Kanishk' && (
                  <button onClick={() => setShowAdminLogin(true)} className="w-full py-5 rounded-3xl bg-[#d4af37]/10 border border-[#d4af37]/20 text-[#d4af37] font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 mt-4 active:scale-95 transition-transform">
                    <ShieldAlert size={18}/> Guardian Portal
                  </button>
                )}

                <button onClick={() => { setIsUnlocked(false); setIsProfileEditing(false); setPin(''); }} className="w-full py-5 rounded-3xl border border-rose-500/20 text-rose-500 font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 mt-4">
                  <LogOut size={18}/> Dissolve Session
                </button>
              </div>
            </div>
            <button onClick={() => setIsProfileEditing(false)} className="w-full py-6 text-black rounded-3xl font-black uppercase tracking-[0.3em] shadow-xl text-[10px] mt-4" style={{ backgroundColor: activeTheme }}>Synchronize Aura</button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAdminLogin && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[600] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-8">
            <div className="w-full glass p-10 rounded-[3.5rem] border border-white/5 flex flex-col items-center gap-8 text-center shadow-2xl">
              <div className={`p-5 rounded-full ${adminError ? 'bg-rose-500/10 text-rose-500 animate-shake' : 'bg-zinc-800 text-[#d4af37]'}`}>
                {adminError ? <AlertCircle size={40} /> : <ShieldCheck size={40} />}
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-serif text-[#d4af37] tracking-[0.2em] uppercase font-bold">Portal Access</h2>
                <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-black">Authorized Logic Verification</p>
              </div>
              <input type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} placeholder="••••" 
                className="w-full bg-white/5 border border-zinc-800 rounded-3xl p-5 text-center text-3xl text-[#d4af37] font-bold tracking-[0.5em] outline-none" />
              <div className="flex gap-4 w-full">
                <button onClick={() => setShowAdminLogin(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500">Abort</button>
                <button onClick={handleAdminAuth} className="flex-1 py-4 bg-[#d4af37] text-black rounded-3xl font-black uppercase tracking-widest text-[10px] active:scale-95 shadow-xl">Authorize</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const formatTime = (s: number) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

export default App;
