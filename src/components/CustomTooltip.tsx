export const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] p-3 rounded-lg shadow-[0px_0px_10px_0px_rgba(0,0,0,0.08)]">
        <p className="text-sm font-semibold text-[var(--text-primary)] mb-2">{label}</p>
        <div className="space-y-1">
          <p className="text-xs flex items-center gap-2 text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[var(--brand-primary)] shrink-0" />
            Đã dùng: <span className="ml-auto font-mono text-[var(--brand-primary)]">{payload[0].value}</span>
          </p>
          <p className="text-xs flex items-center gap-2 text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-default)] shrink-0" />
            Chưa dùng: <span className="ml-auto font-mono text-[var(--text-tertiary)]">{payload[1].value}</span>
          </p>
          <div className="pt-1 mt-1 border-t border-[var(--border-default)]">
            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-tighter">
              Tổng: {payload[0].value + payload[1].value} tài nguyên
            </p>
          </div>
        </div>
      </div>
    );
  }
  return null;
};
