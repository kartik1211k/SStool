import { OPERATIONS } from '../data/machiningData';

const ICONS = {
  facing:     '⬛',
  pocket:     '⬜',
  slot:       '▬',
  drilling:   '●',
  contouring: '◯',
};

export default function OperationSelector({ selected, onChange }) {
  return (
    <div className="bg-[#1c2030] border-b border-white/10 px-4 py-2 flex gap-2 overflow-x-auto">
      {OPERATIONS.map(op => (
        <button
          key={op.id}
          onClick={() => onChange(op.id)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap border transition-all
            ${selected === op.id
              ? 'bg-emerald-400/10 border-emerald-400/60 text-emerald-400'
              : 'bg-transparent border-white/15 text-gray-400 hover:border-emerald-400/40 hover:text-gray-200'
            }`}
        >
          <span>{ICONS[op.id]}</span>
          {op.label}
        </button>
      ))}
    </div>
  );
}
