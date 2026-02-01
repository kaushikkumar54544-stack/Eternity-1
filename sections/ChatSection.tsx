
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Mic, Smile, Paperclip, Phone, Video, CheckCheck, 
  X, Image as ImageIcon, FileText, Download, MapPin, Trash2, Edit2, CheckCircle2, Copy, Map as MapIcon, Camera, Play, Pause, CornerUpLeft, MessageSquare, MicOff
} from 'lucide-react';
import { Message, UserProfile } from '../types';

interface ChatSectionProps {
  currentUser: UserProfile;
  partner: UserProfile;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  onStartCall: (type: 'voice' | 'video') => void;
  themeColor: string;
}

const ChatSection: React.FC<ChatSectionProps> = ({ currentUser, partner, messages, setMessages, onStartCall, themeColor }) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recTime, setRecTime] = useState(0);
  const [showAttach, setShowAttach] = useState(false);
  const [editingMsg, setEditingMsg] = useState<Message | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRec = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const activeAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    
    // Auto-mark seen/read receipts
    const unreadFromPartner = messages.some(m => m.senderId === partner.role && m.status !== 'read');
    if (unreadFromPartner) {
      setMessages(prev => prev.map(m => m.senderId === partner.role && m.status !== 'read' ? { ...m, status: 'read' as const } : m));
    }
  }, [messages, partner.role]);

  useEffect(() => {
    if (isRecording) timerRef.current = setInterval(() => setRecTime(t => t + 1), 1000);
    else { clearInterval(timerRef.current); setRecTime(0); }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const sendMsg = (type: Message['type'], content?: string, fileName?: string, coords?: any) => {
    if (editingMsg) {
      setMessages(prev => prev.map(m => m.id === editingMsg.id ? { ...m, text: inputText, isEdited: true } : m));
      setEditingMsg(null);
      setInputText('');
      return;
    }
    if (!content && !inputText.trim() && type !== 'location') return;
    
    const msg: Message = {
      id: Date.now().toString(),
      senderId: currentUser.role,
      text: type === 'text' ? inputText : '',
      type,
      mediaUrl: content,
      fileName,
      timestamp: Date.now(),
      status: 'sent',
      coords,
      replyToId: replyingTo?.id,
      hiddenFor: []
    };
    
    setMessages(prev => [...prev, msg]);
    if (type === 'text') setInputText('');
    setReplyingTo(null);
    setShowAttach(false);
  };

  const handleCameraCapture = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment'); // Force camera
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          sendMsg('image', ev.target?.result as string, file.name);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleMedia = (mode: 'photo' | 'file') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = mode === 'photo' ? 'image/*' : '*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        if (file.size > 10 * 1024 * 1024) { alert("File is too large (10MB Max)"); return; }
        const r = new FileReader();
        r.onload = ev => sendMsg(mode === 'photo' ? 'image' : 'file', ev.target?.result as string, file.name);
        r.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleLiveLocation = () => {
    if (isLiveTracking) {
      setIsLiveTracking(false);
      return;
    }

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const liveUrl = `https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
        sendMsg('location', liveUrl, undefined, { lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsLiveTracking(true); // Status only, no more auto-spam
      }, () => alert("Location access denied."));
    }
  };

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRec.current = recorder;
      audioChunks.current = [];
      recorder.ondataavailable = e => audioChunks.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) sendMsg('voice', reader.result as string);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
      };
      recorder.start();
      setIsRecording(true);
    } catch (e) { alert("Mic required for Voice Notes"); }
  };

  const stopRec = () => { if (mediaRec.current) mediaRec.current.stop(); setIsRecording(false); };

  const playVoice = (msg: Message) => {
    if (playingId === msg.id) {
      if (activeAudio.current?.paused) activeAudio.current.play();
      else activeAudio.current?.pause();
      return;
    }
    if (activeAudio.current) activeAudio.current.pause();
    const audio = new Audio(msg.mediaUrl);
    activeAudio.current = audio;
    setPlayingId(msg.id);
    audio.play().catch(e => console.error(e));
    audio.ontimeupdate = () => setAudioProgress((audio.currentTime / audio.duration) * 100);
    audio.onended = () => { setPlayingId(null); setAudioProgress(0); };
    audio.onpause = () => setPlayingId(null);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (activeAudio.current) {
      const time = (parseFloat(e.target.value) / 100) * activeAudio.current.duration;
      activeAudio.current.currentTime = time;
    }
  };

  const deleteMsg = (id: string, unsend: boolean) => {
    if (unsend) {
      // Remove globally
      setMessages(prev => prev.filter(m => m.id !== id));
    } else {
      // Hide only for current user
      setMessages(prev => prev.map(m => 
        m.id === id ? { ...m, hiddenFor: [...(m.hiddenFor || []), currentUser.role] } : m
      ));
    }
    setSelectedMsgId(null);
  };

  const handleReaction = (msgId: string, emoji: string) => {
    setMessages(prev => prev.map(m => 
      m.id === msgId ? { ...m, reactions: { ...m.reactions, [currentUser.role]: emoji } } : m
    ));
    setSelectedMsgId(null);
  };

  // Filter out messages deleted for me
  const visibleMessages = messages.filter(m => !m.hiddenFor?.includes(currentUser.role));

  return (
    <div className="h-full flex flex-col bg-[#050505] font-serif overflow-hidden">
      {/* HEADER */}
      <div className="px-6 py-4 glass flex items-center justify-between border-b border-white/5 z-20">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img src={partner.avatar} className="w-12 h-12 rounded-full border-2 border-white/5 p-0.5 shadow-xl" />
            <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#050505] ${isLiveTracking ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-widest uppercase">{partner.name}</h3>
            <p className="text-[8px] text-zinc-600 font-black uppercase tracking-widest flex items-center gap-1.5">
              <CheckCircle2 size={10} style={{ color: themeColor }} /> 
              {isLiveTracking ? 'Sharing Live Path' : 'Direct Link Active'}
            </p>
          </div>
        </div>
        <div className="flex gap-6 text-zinc-500">
          <button onClick={() => onStartCall('video')} className="hover:text-white transition-all active:scale-90"><Video size={22}/></button>
          <button onClick={() => onStartCall('voice')} className="hover:text-white transition-all active:scale-90"><Phone size={22}/></button>
        </div>
      </div>

      {/* MESSAGES LOG */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
        {visibleMessages.map((m) => {
          if (m.type === 'system' || m.type === 'call') return (
            <div key={m.id} className="flex justify-center my-6">
              <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-inner ${m.text.includes('Missed') ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-white/5 text-zinc-600 border-white/5'}`}>
                {m.text}
              </span>
            </div>
          );

          const isMe = m.senderId === currentUser.role;
          const isSelected = selectedMsgId === m.id;
          const repliedMsg = m.replyToId ? messages.find(msg => msg.id === m.replyToId) : null;

          return (
            <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-[85%] relative group" onClick={() => setSelectedMsgId(isSelected ? null : m.id)}>
                
                {/* Long Press Menu */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className={`absolute z-50 glass p-3 rounded-3xl border border-white/10 shadow-2xl flex flex-col gap-2 min-w-[160px] bottom-full mb-3 ${isMe ? 'right-0' : 'left-0'}`}>
                      <div className="flex justify-between p-2 gap-2 border-b border-white/5">
                        {['❤️', '😂', '🔥', '😮', '😢'].map(emoji => (
                          <button key={emoji} onClick={(e) => { e.stopPropagation(); handleReaction(m.id, emoji); }} className="text-xl hover:scale-125 transition-transform">{emoji}</button>
                        ))}
                      </div>
                      <div className="space-y-1">
                        <button onClick={(e) => { e.stopPropagation(); setReplyingTo(m); setSelectedMsgId(null); }} className="w-full flex items-center gap-3 p-2.5 hover:bg-white/5 rounded-xl text-[9px] font-black uppercase text-white"><CornerUpLeft size={12}/> Reply</button>
                        {isMe && m.type === 'text' && (
                          <button onClick={(e) => { e.stopPropagation(); setEditingMsg(m); setInputText(m.text); setSelectedMsgId(null); }} className="w-full flex items-center gap-3 p-2.5 hover:bg-white/5 rounded-xl text-[9px] font-black uppercase text-white"><Edit2 size={12}/> Edit</button>
                        )}
                        <button onClick={(e) => { e.stopPropagation(); deleteMsg(m.id, false); }} className="w-full flex items-center gap-3 p-2.5 hover:bg-rose-500/10 rounded-xl text-[9px] font-black uppercase text-rose-500"><Trash2 size={12}/> Delete for me</button>
                        {isMe && (
                          <button onClick={(e) => { e.stopPropagation(); deleteMsg(m.id, true); }} className="w-full flex items-center gap-3 p-2.5 hover:bg-rose-600/20 rounded-xl text-[9px] font-black uppercase text-rose-600"><X size={12}/> Unsend</button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className={`px-5 py-4 rounded-[2rem] shadow-xl relative transition-all ${isMe ? 'text-black rounded-tr-none' : 'bg-zinc-900 text-white rounded-tl-none border border-white/5'}`} style={{ backgroundColor: isMe ? themeColor : undefined }}>
                  {repliedMsg && (
                    <div className={`mb-3 p-2 rounded-xl border-l-2 bg-black/10 text-[10px] opacity-70 flex flex-col gap-1 overflow-hidden ${isMe ? 'border-black' : 'border-white'}`}>
                       <span className="font-black uppercase text-[8px]">{repliedMsg.senderId === currentUser.role ? 'You' : repliedMsg.senderId}</span>
                       <p className="truncate italic">"{repliedMsg.text || 'Media Content'}"</p>
                    </div>
                  )}

                  {m.type === 'image' && <img src={m.mediaUrl} className="rounded-2xl mb-2 w-full shadow-lg max-h-72 object-cover" loading="lazy" />}
                  
                  {m.type === 'location' && (
                    <div className="space-y-2">
                      <a href={m.mediaUrl} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 bg-black/10 rounded-2xl border border-white/5">
                        <MapPin size={20} className={isMe ? 'text-black' : 'text-blue-500'} />
                        <div className="flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider">Satellite Archive</p>
                          <p className="text-[8px] opacity-60 font-black">View Coordinate Map</p>
                        </div>
                      </a>
                    </div>
                  )}

                  {m.type === 'voice' && (
                    <div className="flex items-center gap-4 p-2 min-w-[240px]">
                      <button onClick={(e) => { e.stopPropagation(); playVoice(m); }} className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-90 ${isMe ? 'bg-black text-white' : 'bg-white/10 text-white'}`}>
                        {playingId === m.id && !activeAudio.current?.paused ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                      </button>
                      <div className="flex-1 space-y-2">
                        <input 
                          type="range" 
                          min="0" max="100" 
                          value={playingId === m.id ? audioProgress : 0} 
                          onChange={handleSeek}
                          onClick={e => e.stopPropagation()}
                          className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white"
                        />
                        <div className="flex justify-between items-center px-1">
                          <p className="text-[8px] font-black uppercase opacity-40 tracking-widest">Aura Frequency</p>
                          <p className="text-[8px] font-black opacity-40">{playingId === m.id ? 'Playing' : 'Vocal'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {m.text && <p className="text-[14px] leading-relaxed font-bold tracking-tight whitespace-pre-line">{m.text}</p>}
                  
                  <div className={`flex justify-end items-center gap-1.5 mt-2.5 ${isMe ? 'text-black/40' : 'text-zinc-600'}`}>
                    <span className="text-[8px] font-black">{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMe && (m.status === 'read' ? <CheckCheck size={14} className="text-black" /> : <CheckCheck size={14} className="opacity-40" />)}
                  </div>

                  {m.reactions && Object.keys(m.reactions).length > 0 && (
                    <div className="absolute -bottom-4 right-2 flex -space-x-1">
                      {Object.values(m.reactions).map((emoji, i) => (
                        <div key={i} className="w-6 h-6 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-[10px] shadow-2xl">{emoji}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* INPUT HUB */}
      <div className="p-6 glass border-t border-white/5 relative z-40">
        <AnimatePresence>
          {isRecording && (
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20 }} className="absolute -top-24 left-6 right-6 glass p-6 rounded-[2.5rem] flex items-center justify-between border-white/10 border shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-rose-600 rounded-full animate-pulse shadow-[0_0_15px_#e11d48]" />
                <span className="text-lg font-black font-mono text-white tracking-widest">{formatTime(recTime)}</span>
              </div>
              <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest animate-pulse">Capturing Essence...</p>
              <button onClick={stopRec} className="w-12 h-12 rounded-full bg-rose-600 flex items-center justify-center shadow-lg active:scale-90 transition-transform"><Send size={20} className="text-white ml-0.5"/></button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col gap-4">
          {replyingTo && (
            <div className="px-4 py-3 bg-white/5 rounded-2xl border-l-4 flex items-center justify-between" style={{ borderColor: themeColor }}>
              <div className="overflow-hidden">
                <p className="text-[9px] font-black uppercase text-zinc-500">Replying to {replyingTo.senderId}</p>
                <p className="text-[11px] truncate opacity-80">{replyingTo.text || 'Asset File'}</p>
              </div>
              <button onClick={() => setReplyingTo(null)} className="p-2"><X size={16}/></button>
            </div>
          )}

          {editingMsg && (
            <div className="px-4 py-3 bg-zinc-900 rounded-2xl border-l-4 border-emerald-500 flex items-center justify-between">
              <div>
                 <p className="text-[9px] font-black uppercase text-emerald-500">Soul Editing</p>
                 <p className="text-[11px] truncate">{editingMsg.text}</p>
              </div>
              <button onClick={() => { setEditingMsg(null); setInputText(''); }} className="p-2"><X size={16}/></button>
            </div>
          )}

          <AnimatePresence>
            {showAttach && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-4 gap-4 px-2">
                {[
                  { label: 'CAMERA', icon: Camera, bg: 'bg-indigo-600', action: handleCameraCapture },
                  { label: 'VAULT', icon: FileText, bg: 'bg-blue-600', action: () => handleMedia('file') },
                  { label: isLiveTracking ? 'STOP' : 'LIVE', icon: isLiveTracking ? MicOff : MapPin, bg: isLiveTracking ? 'bg-rose-600' : 'bg-green-600', action: handleLiveLocation },
                  { label: 'PHOTOS', icon: ImageIcon, bg: 'bg-rose-600', action: () => handleMedia('photo') },
                ].map(item => (
                  <button key={item.label} onClick={item.action} className="flex flex-col items-center gap-2.5 glass p-4 rounded-[1.8rem] border-white/5 border hover:border-white/10 transition-all group">
                    <div className={`w-10 h-10 rounded-full ${item.bg} flex items-center justify-center shadow-lg group-active:scale-90 ${item.label === 'STOP' ? 'animate-pulse' : ''}`}>
                      <item.icon size={18} className="text-white"/>
                    </div>
                    <span className="text-[8px] font-black uppercase text-zinc-500">{item.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3">
            <div className="flex-1 bg-zinc-900 rounded-[2rem] flex items-center px-5 py-4 border border-white/5 focus-within:border-white/10 transition-all shadow-inner">
              <Smile size={22} className="text-zinc-600 mr-3 cursor-pointer hover:text-white" />
              <input 
                type="text" 
                placeholder="Whisper to Eternity..." 
                value={inputText} 
                onChange={e => setInputText(e.target.value)} 
                onKeyPress={e => e.key === 'Enter' && sendMsg('text')} 
                className="flex-1 bg-transparent outline-none text-sm text-zinc-100 placeholder:text-zinc-800 tracking-wide font-medium" 
              />
              <button onClick={() => setShowAttach(!showAttach)} className={`transition-all duration-300 ${showAttach ? 'rotate-45 text-white' : 'text-zinc-600'}`}><Paperclip size={22}/></button>
            </div>
            
            <button 
              onClick={inputText.trim() ? () => sendMsg('text') : (isRecording ? stopRec : startRec)} 
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl active:scale-90`}
              style={{ backgroundColor: isRecording ? '#e11d48' : themeColor }}
            >
              {inputText.trim() ? <Send size={24} className="text-black ml-1"/> : <Mic size={24} className={isRecording ? 'text-white animate-pulse' : 'text-black'} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const formatTime = (s: number) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

export default ChatSection;
