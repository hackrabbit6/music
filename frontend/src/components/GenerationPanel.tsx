import { useState } from 'react';

interface Props {
  apiKey: string;
  onAudioGenerated?: (url: string, title: string) => void;
}

export default function GenerationPanel({ apiKey, onAudioGenerated }: Props) {
  const [prompt, setPrompt] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [isInstrumental, setIsInstrumental] = useState(true);

  // Sync instrumental state with voice selection
  const handleVoiceChange = (voice: 'female' | 'male' | 'instrumental') => {
    setVoiceGender(voice);
    setIsInstrumental(voice === 'instrumental');
  };
  const [loading, setLoading] = useState(false);
  const [generatingLyrics, setGeneratingLyrics] = useState(false);
  const [error, setError] = useState('');
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [voiceGender, setVoiceGender] = useState<'female' | 'male' | 'instrumental'>('instrumental');
  const [language, setLanguage] = useState<'chinese' | 'english' | 'instrumental'>('instrumental');
  const [successData, setSuccessData] = useState<{ music_id: string; file_url: string } | null>(null);

  const toggleStyle = (style: string) => {
    setSelectedStyles(prev =>
      prev.includes(style)
        ? prev.filter(s => s !== style)
        : [...prev, style]
    );
  };
  const promptIdeas = [
    '电影感弦乐，层层推进，适合片头',
    '清晨城市节拍，轻电子，带一点未来感',
    '木吉他与钢琴，温暖治愈，适合播客片尾',
    '赛博朋克风格，电子合成器，霓虹氛围'
  ];

  const styleCategories = [
    {
      title: '情绪',
      styles: ['温暖治愈', '悲伤抒情', '欢快活泼', '神秘深邃', '平静放松', '热血激昂']
    },
    {
      title: '场景',
      styles: ['电影片头', '咖啡馆背景', '健身运动', '睡前放松', '工作专注', '派对舞曲']
    },
    {
      title: '风格',
      styles: ['古典交响', '电子音乐', '爵士蓝调', '民谣吉他', '摇滚金属', '流行抒情']
    }
  ];

  const handleGenerateLyrics = async () => {
    if (!apiKey) {
      setError('请先设置 API Key');
      return;
    }
    setGeneratingLyrics(true);
    setError('');
    try {
      const response = await fetch('/api/lyrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey
        },
        body: JSON.stringify({
          mode: 'write_full_song',
          prompt: prompt
        })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({ error: '歌词生成失败' }));
        throw new Error(data.error || '歌词生成失败');
      }
      const data = await response.json();
      setLyrics(data.lyrics || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : '歌词生成失败');
    } finally {
      setGeneratingLyrics(false);
    }
  };

  const handleGenerate = async () => {
    if (!apiKey) {
      setError('请先设置 API Key');
      return;
    }
    setLoading(true);
    setError('');

    // Combine prompt with selected styles
    const stylePart = selectedStyles.length > 0 ? selectedStyles.join('、') + '风格，' : '';
    const fullPrompt = stylePart + prompt;

    try {
      const response = await fetch('/api/generate/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey
        },
        body: JSON.stringify({
          prompt: fullPrompt,
          lyrics: isInstrumental ? undefined : lyrics,
          is_instrumental: isInstrumental,
          voice_gender: voiceGender,
          language: language,
          stream: false,
          audio_setting: {
            sample_rate: 44100,
            bitrate: 256000,
            format: 'mp3'
          }
        })
      });
      const data = await response.json().catch(() => ({ error: '音乐生成失败' }));
      if (!response.ok) {
        throw new Error(data.error || '音乐生成失败');
      }
      if (data.file_url) {
        setSuccessData({ music_id: data.music_id, file_url: data.file_url });
        const backendOrigin = window.location.port === '3000'
          ? window.location.origin
          : 'http://localhost:3000';
        const audioUrl = `${backendOrigin}${data.file_url}`;
        onAudioGenerated?.(audioUrl, fullPrompt.slice(0, 50));
      } else {
        throw new Error('音乐生成成功但未返回音频地址');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '音乐生成失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-8 py-12 min-h-[calc(100dvh-8rem)]">
      {/* Main Prompt Section */}
      <div className="mb-10">
        <h2 className="section-title mb-3">创作音乐</h2>
        <p className="text-[var(--text-secondary)] text-base">
          描述你想要的音乐，让 AI 为你生成
        </p>
      </div>

      {/* Prompt Input Card */}
      <div className="card p-8 mb-6">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full h-36 text-lg bg-transparent border-none outline-none resize-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          placeholder="在这里描述你想要的音乐..."
        />

        {/* Quick Ideas */}
        <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-[var(--border)]">
          {promptIdeas.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setPrompt(idea)}
              className="tag"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>

      {/* Style Selection */}
      <div className="card p-8 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-[var(--text-primary)] text-lg">选择风格</h3>
            <p className="text-sm text-[var(--text-muted)] mt-1">点击选择一种或多种风格</p>
          </div>
          {selectedStyles.length > 0 && (
            <button
              onClick={() => setSelectedStyles([])}
              className="text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium"
            >
              清除全部
            </button>
          )}
        </div>
        <div className="space-y-6">
          {styleCategories.map((category) => (
            <div key={category.title}>
              <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-3 block">
                {category.title}
              </span>
              <div className="flex flex-wrap gap-2">
                {category.styles.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => toggleStyle(style)}
                    className={`tag ${selectedStyles.includes(style) ? 'active' : ''}`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Options Row */}
      <div className="flex items-center justify-between mb-6">
        {/* Voice Gender */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[var(--text-secondary)]">人声</span>
            <div className="flex rounded-2xl bg-[var(--bg-soft)] p-1.5">
              <button
                onClick={() => handleVoiceChange('instrumental')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  voiceGender === 'instrumental'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                纯音乐
              </button>
              <button
                onClick={() => handleVoiceChange('female')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  voiceGender === 'female'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                女声
              </button>
              <button
                onClick={() => handleVoiceChange('male')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  voiceGender === 'male'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                男声
              </button>
            </div>
          </div>

          {/* Language */}
          {voiceGender !== 'instrumental' && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-[var(--text-secondary)]">语言</span>
              <div className="flex rounded-2xl bg-[var(--bg-soft)] p-1.5">
                <button
                  onClick={() => setLanguage('chinese')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    language === 'chinese'
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  中文
                </button>
                <button
                  onClick={() => setLanguage('english')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    language === 'english'
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  英文
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Lyrics AI Assist */}
        {voiceGender !== 'instrumental' && (
          <button
            onClick={handleGenerateLyrics}
            disabled={generatingLyrics || !prompt}
            className="btn-secondary"
          >
            {generatingLyrics ? '生成中...' : 'AI 写词'}
          </button>
        )}
      </div>

      {/* Lyrics Section */}
      {voiceGender !== 'instrumental' && (
        <div className="card p-8 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)] text-lg">歌词</h3>
            <span className="text-xs text-[var(--text-muted)]">
              支持 [Verse]、[Chorus]、[Bridge] 等标签
            </span>
          </div>
          <textarea
            value={lyrics}
            onChange={(e) => setLyrics(e.target.value)}
            className="w-full h-48 text-sm bg-transparent border-none outline-none resize-none text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] font-mono"
            placeholder="[Verse 1]&#10;在这里写歌词...&#10;&#10;[Chorus]&#10;副歌部分..."
          />
        </div>
      )}

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={loading || !prompt}
        className="btn-primary w-full"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-3">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            {voiceGender === 'instrumental' ? '生成中，请稍候...' : '创作中，请稍候...'}
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            {voiceGender === 'instrumental' ? '开始生成' : '创作歌曲'}
          </span>
        )}
      </button>

      {/* Success */}
      {successData && (
        <div className="mt-4 p-5 rounded-2xl bg-[var(--success)]/10 border border-[var(--success)]/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-[var(--success)]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              <span className="text-sm font-medium">生成成功！</span>
            </div>
            <button
              onClick={() => setSuccessData(null)}
              className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 p-5 rounded-2xl bg-[var(--danger)]/10 border border-[var(--danger)]/20 text-[var(--danger)] text-sm">
          {error}
        </div>
      )}

      {/* Tips */}
      <div className="mt-12 pt-10 border-t border-[var(--border)]">
        <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-5">创作提示</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="card p-5">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center mb-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
              </svg>
            </div>
            <h5 className="font-semibold text-[var(--text-primary)] mb-2">风格描述</h5>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">使用「电影感」「赛博朋克」「治愈系」等风格词</p>
          </div>
          <div className="card p-5">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-secondary)]/10 flex items-center justify-center mb-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-secondary)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <h5 className="font-semibold text-[var(--text-primary)] mb-2">场景说明</h5>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">添加「适合片头」「咖啡馆背景音乐」等场景</p>
          </div>
          <div className="card p-5">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center mb-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
            <h5 className="font-semibold text-[var(--text-primary)] mb-2">乐器指定</h5>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">加入「钢琴」「电子合成器」「弦乐」等乐器</p>
          </div>
        </div>
      </div>
    </div>
  );
}
