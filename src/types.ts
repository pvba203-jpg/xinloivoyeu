export interface AppSettings {
  senderName: string;
  receiverName: string;
  letterTitle: string;
  letterContent: string;
  avatar1: string; // Boy avatar (Data URL or Unsplash URL)
  avatar2: string; // Girl avatar (Data URL or Unsplash URL)
  backgroundImage: string; // Background Image URL or Data URL
  musicUrl: string; // MP3 music URL
  isSynthEnabled: boolean; // Fallback to cute retro music box synth
  beggingMessages: string[];
}

export type AppStage = 'intro' | 'letter' | 'accepted';
