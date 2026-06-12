interface Segment {
  start: number;
  end: number;
  label: string;
}

interface Props {
  segments: Segment[];
}

export default function StructureVisualizer({ segments }: Props) {
  const colors: Record<string, string> = {
    intro: 'bg-[var(--accent)]',
    verse: 'bg-[var(--accent-light)]',
    chorus: 'bg-[var(--accent-secondary)]',
    outro: 'bg-[var(--text-muted)]',
    bridge: 'bg-[var(--accent)]'
  };

  const totalDuration = segments.reduce((sum, s) => sum + (s.end - s.start), 0);

  return (
    <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border)]">
      <h3 className="font-semibold text-[var(--text-primary)] mb-3">歌曲结构</h3>
      <div className="flex h-10 rounded-lg overflow-hidden">
        {segments.map((segment, i) => {
          const width = ((segment.end - segment.start) / totalDuration) * 100;
          return (
            <div
              key={i}
              className={`${colors[segment.label] || 'bg-[var(--text-muted)]'} flex items-center justify-center text-xs text-white font-medium`}
              style={{ width: `${width}%` }}
              title={`${segment.label}: ${segment.start}s - ${segment.end}s`}
            >
              {segment.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}
