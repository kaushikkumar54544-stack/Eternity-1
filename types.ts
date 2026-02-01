
export enum AppSection {
  CHAT = 'chat',
  GALLERY = 'gallery',
  STORIES = 'stories',
  SHAYARI = 'shayari',
  QUIZ = 'quiz',
  ADMIN = 'admin'
}

export type AppTheme = 'gold' | 'blue' | 'charcoal' | 'emerald';

export interface Message {
  id: string;
  senderId: string;
  text: string;
  type: 'text' | 'image' | 'voice' | 'location' | 'file' | 'system' | 'call';
  mediaUrl?: string;
  fileName?: string;
  timestamp: number;
  status: 'sent' | 'delivered' | 'read';
  reactions?: Record<string, string>;
  isEdited?: boolean;
  replyToId?: string;
  duration?: number;
  coords?: { lat: number; lng: number };
  hiddenFor?: string[]; // To track "Delete for me"
}

export interface GalleryItem {
  id: string;
  url: string;
  title: string;
  description: string;
  createdAt: number;
}

export interface Story {
  id: string;
  type: 'text' | 'image' | 'video';
  content: string;
  user: string;
  time: string;
  createdAt: number;
  bgColor?: string;
}

export interface Shayari {
  id: string;
  content: string;
  author: string;
}

export interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface UserProfile {
  name: string;
  status: string;
  avatar: string;
  role: 'Anjali' | 'Kanishk';
  theme: AppTheme;
  pin: string;
}
