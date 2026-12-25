import { useEffect } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export default function Modal({ title, onClose, children }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg flex flex-col rounded-sheet"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          maxHeight: '85dvh',
        }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div
            className="w-9 h-[4px] rounded-full"
            style={{ background: 'var(--border-strong)' }}
          />
        </div>

        {/* Header */}
        <div
          className="flex items-center justify-between px-5 pb-3 pt-1 flex-shrink-0"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <h2 className="text-[17px] font-semibold" style={{ color: 'var(--fg)' }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-[15px] font-medium transition-opacity active:opacity-60"
            style={{ color: 'var(--fg-2)' }}
          >
            Schliessen
          </button>
        </div>

        {/* Scrollable content */}
        <div
          className="px-5 py-5 overflow-y-auto flex-1"
          style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
