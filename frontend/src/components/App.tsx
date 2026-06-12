import { useState } from 'react';
import GenerationPanel from './GenerationPanel';
import PlaybackControls from './PlaybackControls';
import MusicLibrary from './MusicLibrary';
import SettingsModal from './SettingsModal';

type Tab = 'generate' | 'library';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('generate');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(localStorage.getItem('minimax_api_key') || '');
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  const [currentTrackTitle, setCurrentTrackTitle] = useState<string>('MiniMax Music');

  const handlePlayTrack = (url: string, title: string) => {
    setCurrentAudioUrl(url);
    setCurrentTrackTitle(title);
  };

  const handleSaveApiKey = (key: string) => {
    localStorage.setItem('minimax_api_key', key);
    setApiKey(key);
    setShowSettings(false);
  };

  return (
    <div className="app-shell">
      {/* Minimal Top Bar */}
      <header className="fixed inset-x-0 top-0 z-30 h-16 flex items-center justify-between px-8 bg-[var(--bg-card)]/90 backdrop-blur-md border-b border-[var(--border)]">
        {/* Left: Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <span className="font-body font-semibold text-base text-[var(--text-primary)] tracking-tight">Neon Composer</span>
        </div>

        {/* Center: Tab Switcher */}
        <nav className="flex items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-soft)]">
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'generate'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            创作
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'library'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            作品库
          </button>
        </nav>

        {/* Right: Status + Settings */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-soft)] text-xs font-medium">
            <span className={`w-2 h-2 rounded-full ${apiKey ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'}`} />
            <span className="text-[var(--text-secondary)]">{apiKey ? '已连接' : '未连接'}</span>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-soft)] transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="pt-14 pb-24 min-h-[100dvh]">
        {activeTab === 'generate' ? (
          <GenerationPanel
            apiKey={apiKey}
            onAudioGenerated={(url, title) => {
              setCurrentAudioUrl(url);
              setCurrentTrackTitle(title);
            }}
          />
        ) : (
          <MusicLibrary apiKey={apiKey} onPlayTrack={handlePlayTrack} />
        )}
      </main>

      {/* Playback Controls */}
      <PlaybackControls audioUrl={currentAudioUrl} trackTitle={currentTrackTitle} />

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          apiKey={apiKey}
          onSave={handleSaveApiKey}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
