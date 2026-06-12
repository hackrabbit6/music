import { createContext, useContext, useState, ReactNode } from 'react';

interface AudioContextType {
  audioUrl: string | null;
  setAudioUrl: (url: string | null) => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  return (
    <AudioContext.Provider value={{ audioUrl, setAudioUrl }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return context;
}
