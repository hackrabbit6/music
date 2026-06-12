import { useState } from 'react';

interface LyricsResult {
  song_title: string;
  style_tags: string;
  lyrics: string;
}

export default function LyricsPanel({ apiKey }: { apiKey: string }) {
  const [mode, setMode] = useState<'write_full_song' | 'edit'>('write_full_song');
  const [prompt, setPrompt] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LyricsResult | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!apiKey) {
      setError('请先设置 API Key');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/lyrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey
        },
        body: JSON.stringify({ mode, prompt, title })
      });
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('歌词生成失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">歌词生成</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">模式</label>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as 'write_full_song' | 'edit')}
          className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]"
        >
          <option value="write_full_song">完整创作</option>
          <option value="edit">编辑续写</option>
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">主题/提示词</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full h-24 px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] resize-none"
          placeholder="一首关于夏日海边的轻快情歌"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">歌曲标题（可选）</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]"
          placeholder="夏日海风"
        />
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading || !prompt}
        className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-light)] transition-colors disabled:opacity-50"
      >
        {loading ? '生成中...' : '生成歌词'}
      </button>

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/20 text-[var(--danger)] text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">{result.song_title}</h3>
          <p className="text-sm text-[var(--text-muted)] mb-3">风格: {result.style_tags}</p>
          <pre className="p-4 rounded-xl bg-[var(--bg-deep)] whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
            {result.lyrics}
          </pre>
        </div>
      )}
    </div>
  );
}
