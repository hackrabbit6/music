import { useState, useEffect, useRef } from 'react';

interface Music {
  id: string;
  title: string;
  description: string | null;
  lyrics: string | null;
  file_path: string | null;
  created_at: string;
}

interface HistoryItem {
  id: string;
  model: string | null;
  description: string | null;
  lyrics: string | null;
  params: string | null;
  music_id: string | null;
  created_at: string;
}

interface Props {
  apiKey: string;
  onPlayTrack?: (url: string, title: string) => void;
}

export default function MusicLibrary({ apiKey, onPlayTrack }: Props) {
  const [musicList, setMusicList] = useState<Music[]>([]);
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchMusic();
  }, []);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const fetchMusic = async () => {
    try {
      const [musicResponse, historyResponse] = await Promise.all([
        fetch('/api/music'),
        fetch('/api/history')
      ]);
      const musicData = await musicResponse.json();
      const historyData = await historyResponse.json();
      setMusicList(musicData);
      setHistoryList(historyData);
    } catch (err) {
      console.error('Failed to fetch music');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除这首音乐？')) return;
    await fetch(`/api/music/${id}`, { method: 'DELETE' });
    setMusicList(musicList.filter((m) => m.id !== id));
  };

  const handleStartEdit = (music: Music) => {
    setEditingId(music.id);
    setEditingTitle(music.title);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editingTitle.trim()) return;
    try {
      const res = await fetch(`/api/music/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editingTitle.trim() })
      });
      const updated = await res.json();
      setMusicList(musicList.map((m) => (m.id === id ? updated : m)));
    } catch (err) {
      console.error('Failed to update title');
    }
    setEditingId(null);
  };

  const handlePlay = (music: Music) => {
    if (!music.file_path || !onPlayTrack) return;
    const backendOrigin = window.location.port === '3000'
      ? window.location.origin
      : 'http://localhost:3000';
    // file_path = "./data/tracks/xxx.mp3" → extract filename → "/tracks/xxx.mp3"
    const filename = music.file_path.replace(/^\.\/data\/tracks\//, '');
    const audioUrl = `${backendOrigin}/tracks/${filename}`;
    onPlayTrack(audioUrl, music.title);
  };

  const getTrackHistory = (musicId: string) =>
    historyList.filter((item) => item.music_id === musicId);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-end gap-1">
            <div className="wave-bar" />
            <div className="wave-bar" />
            <div className="wave-bar" />
            <div className="wave-bar" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-12">
      <div className="mb-10">
        <h2 className="section-title mb-3">作品库</h2>
        <p className="text-[var(--text-secondary)] text-base">
          所有生成的音乐作品都会保存在这里
        </p>
      </div>

      {musicList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 rounded-2xl bg-[var(--bg-card)] border border-dashed border-[var(--border)]">
          <div className="w-16 h-16 rounded-2xl bg-[var(--bg-soft)] flex items-center justify-center mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">暂无作品</h3>
          <p className="text-sm text-[var(--text-muted)] text-center">去创作台生成你的第一首歌吧</p>
        </div>
      ) : (
        <div className="space-y-4">
          {musicList.map((music) => {
            const trackHistory = getTrackHistory(music.id);

            return (
              <div key={music.id} className="card overflow-hidden">
                {/* Track Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      {/* Play Button */}
                      <button
                        onClick={() => handlePlay(music)}
                        className="w-10 h-10 rounded-full bg-[var(--accent)] text-white flex items-center justify-center transition-all hover:bg-[var(--accent-hover)] shrink-0"
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M4 2.5v11l9-5.5-9-5.5z" />
                        </svg>
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium">作品</span>
                          <span className="text-xs text-[var(--text-muted)] font-mono">#{music.id.slice(0, 8)}</span>
                        </div>

                        {/* Editable Title */}
                        {editingId === music.id ? (
                          <input
                            ref={editInputRef}
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={() => handleSaveEdit(music.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit(music.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="text-lg font-semibold bg-[var(--bg-soft)] border border-[var(--accent)] rounded-lg px-3 py-1 text-[var(--text-primary)] outline-none w-full max-w-md"
                          />
                        ) : (
                          <h3
                            onClick={() => handleStartEdit(music)}
                            className="text-lg font-semibold text-[var(--text-primary)] cursor-pointer hover:text-[var(--accent)] transition-colors truncate"
                            title="点击修改标题"
                          >
                            {music.title}
                          </h3>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-[var(--text-muted)]">
                        {new Date(music.created_at).toLocaleDateString('zh-CN')}
                      </span>
                      <button
                        onClick={() => handleDelete(music.id)}
                        className="px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        删除
                      </button>
                    </div>
                  </div>

                  {music.description && editingId !== music.id && (
                    <p className="mt-2 text-sm text-[var(--text-secondary)] truncate pl-14">
                      {music.description}
                    </p>
                  )}
                </div>

                {/* History Timeline */}
                {trackHistory.length > 0 && (
                  <div className="px-6 pb-6 border-t border-[var(--border)] pt-4">
                    <details className="group">
                      <summary className="flex items-center justify-between cursor-pointer text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                        <span className="flex items-center gap-2">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                          生成记录 ({trackHistory.length})
                        </span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="transform group-open:rotate-180 transition-transform">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </summary>
                      <div className="mt-4 space-y-3">
                        {trackHistory.map((item) => (
                          <div key={item.id} className="p-4 rounded-xl bg-[var(--bg-soft)]">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-[var(--bg-card)] text-xs font-medium text-[var(--text-secondary)]">
                                {item.model || 'music-2.6'}
                              </span>
                              <span className="text-xs text-[var(--text-muted)] font-mono">#{item.id.slice(0, 6)}</span>
                              <span className="text-xs text-[var(--text-muted)]">
                                {new Date(item.created_at).toLocaleString('zh-CN')}
                              </span>
                            </div>
                            {item.description && (
                              <p className="text-sm text-[var(--text-secondary)]">{item.description}</p>
                            )}
                            {item.lyrics && (
                              <details className="mt-3">
                                <summary className="text-xs text-[var(--accent)] cursor-pointer hover:text-[var(--accent-hover)]">查看歌词</summary>
                                <pre className="mt-2 p-3 rounded-lg bg-[var(--bg-card)] text-xs text-[var(--text-secondary)] whitespace-pre-wrap font-mono">
                                  {item.lyrics}
                                </pre>
                              </details>
                            )}
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
