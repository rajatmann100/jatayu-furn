import { FinishId } from '../types/product';
import { FINISHES } from '../data/catalog';

interface FinishToggleProps {
  finish: FinishId;
  onChange: (finish: FinishId) => void;
  size?: 'sm' | 'md';
}

export function FinishToggle({ finish, onChange, size = 'sm' }: FinishToggleProps) {
  const pad = size === 'md' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';
  const dot = size === 'md' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5';

  return (
    <div className="inline-flex rounded-full border border-[#DCD5CA] bg-[#FAF8F4] p-0.5" role="group" aria-label="Timber">
      {FINISHES.map((option) => {
        const selected = finish === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            aria-label={option.label}
            onClick={() => onChange(option.id)}
            className={`flex items-center gap-1.5 rounded-full font-medium transition ${pad} ${
              selected ? 'bg-[#1C1917] text-[#FAF8F4]' : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <span
              className={`${dot} rounded-full border border-black/20`}
              style={{ backgroundColor: option.hex }}
            />
            <span className={size === 'sm' ? 'hidden sm:inline' : undefined}>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
