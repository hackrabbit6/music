import { useState } from 'react';

interface PreprocessResult {
  cover_feature_id: string;
  formatted_lyrics: string;
  structure_result: {
    segments: Array<{ start: number; end: number; label: string }>;
  };
  audio_duration: number;
}

export default function CoverUploader({ apiKey }: { apiKey: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PreprocessResult | null>(null);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!apiKey) {
      setError('请先设置 API Key');
      return;
    }
    if (!file) {
      setError('请选择音频文件');
      return;
    }

    setLoading(true);
    setError('');

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const audioBase64 = (reader.result as string).split(',')[1];
      try {
        const response = await fetch('/api/generate/cover-preprocess', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': apiKey
          },
          body: JSON.stringify({ audio_base64: audioBase64 })
        });
        const data = await response.json();
        setResult(data);
      } catch (err) {
        setError('上传失败');
      } finally {
        setLoading(false);
      }
    };
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">翻唱上传</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">上传参考音频</label>
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]"
        />
      </div>

      <button
        onClick={handleUpload}
        disabled={loading || !file}
        className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-light)] transition-colors disabled:opacity-50"
      >
        {loading ? '处理中...' : '上传并分析'}
      </button>

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/20 text-[var(--danger)] text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6">
          <h3 className="font-semibold text-[var(--text-primary)] mb-2">提取的歌词</h3>
          <pre className="p-4 rounded-xl bg-[var(--bg-deep)] whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
            {result.formatted_lyrics}
          </pre>
          <p className="mt-3 text-sm text-[var(--text-muted)]">音频时长: {result.audio_duration}秒</p>
        </div>
      )}
    </div>
  );
}
