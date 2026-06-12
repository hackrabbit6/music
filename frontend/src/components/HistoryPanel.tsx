import { useState, useEffect } from 'react';

interface HistoryItem {
  id: string;
  model: string | null;
  description: string | null;
  lyrics: string | null;
  created_at: string;
}

export default function HistoryPanel() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/history');
      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.error('Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex items-end gap-1">
        <div className="wave-bar" />
        <div className="wave-bar" />
        <div className="wave-bar" />
        <div className="wave-bar" />
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">生成历史</h2>
      <p className="text-[var(--text-muted)] mb-6">每一次生成，都是可追溯的创作轨迹</p>

      {history.length === 0 ? (
        <div className="text-center py-12 text-[var(--text-muted)]">
          暂无生成记录
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <div key={item.id} className="p-5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)]">
              <div className="flex items-center gap-3 mb-3">
                <span className="px-2 py-0.5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] text-xs font-medium">
                  {item.model || 'Unknown'}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">#{item.id.slice(0, 8)}</span>
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(item.created_at).toLocaleString('zh-CN')}
                </span>
              </div>
              <p className="text-[var(--text-secondary)]">{item.description || '无描述'}</p>
              {item.lyrics && (
                <details className="mt-3">
                  <summary className="text-sm text-[var(--accent)] cursor-pointer">查看歌词</summary>
                  <pre className="mt-2 p-3 rounded-lg bg-[var(--bg-deep)] text-xs text-[var(--text-secondary)] whitespace-pre-wrap">
                    {item.lyrics}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
