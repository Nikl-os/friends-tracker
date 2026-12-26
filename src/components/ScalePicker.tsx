interface ScalePickerProps {
  value: number;
  onChange: (v: number) => void;
  lowLabel: string;
  highLabel: string;
}

export default function ScalePicker({ value, onChange, lowLabel, highLabel }: ScalePickerProps) {
  return (
    <div>
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className="flex-1 h-9 rounded-[10px] text-[13px] font-semibold transition-all active:scale-95"
            style={
              n === value
                ? { background: 'var(--accent)', color: 'var(--bg)' }
                : {
                    background: 'var(--surface-2)',
                    color: n < value ? 'var(--fg-2)' : 'var(--fg-3)',
                    border: '1px solid var(--border)',
                  }
            }
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-[11px]" style={{ color: 'var(--fg-3)' }}>
          {lowLabel}
        </span>
        <span className="text-[11px]" style={{ color: 'var(--fg-3)' }}>
          {highLabel}
        </span>
      </div>
    </div>
  );
}
