import { MATERIALS } from '../data/machiningData';

const FIELD_META = {
  toolDiameter:    { label: 'Tool Diameter',       unit: 'mm',       min: 1,     max: 100,  step: 0.5   },
  numTeeth:        { label: 'No. of Teeth (z)',     unit: '',         min: 1,     max: 12,   step: 1     },
  cuttingSpeed:    { label: 'Cutting Speed (Vc)',   unit: 'm/min',    min: 10,    max: 600,  step: 1     },
  feedPerTooth:    { label: 'Feed per Tooth (fz)',  unit: 'mm/tooth', min: 0.001, max: 0.5,  step: 0.001 },
  lengthOfCut:     { label: 'Length of Cut',        unit: 'mm',       min: 1,     max: 5000, step: 1     },
  width:           { label: 'Width of Cut',         unit: 'mm',       min: 1,     max: 2000, step: 1     },
  depth:           { label: 'Total Depth',          unit: 'mm',       min: 0.1,   max: 200,  step: 0.1   },
  maxDepthPerPass: { label: 'Depth per Pass (ap)',  unit: 'mm',       min: 0.1,   max: 50,   step: 0.1   },
  stepover:        { label: 'Stepover (ae)',        unit: '%',        min: 10,    max: 100,  step: 1     },
  approach:        { label: 'Approach Length',      unit: 'mm',       min: 0,     max: 50,   step: 1     },
  retract:         { label: 'Retract Length',       unit: 'mm',       min: 0,     max: 50,   step: 1     },
  idleTime:        { label: 'Idle Time',            unit: 'sec',      min: 0,     max: 300,  step: 1     },
  toolChangeTime:  { label: 'Tool Change Time',     unit: 'sec',      min: 0,     max: 120,  step: 1     },
};

const OP_FIELDS = {
  facing:     ['toolDiameter','numTeeth','cuttingSpeed','feedPerTooth','lengthOfCut','width','depth','maxDepthPerPass','stepover','approach','retract','idleTime','toolChangeTime'],
  pocket:     ['toolDiameter','numTeeth','cuttingSpeed','feedPerTooth','lengthOfCut','width','depth','maxDepthPerPass','stepover','approach','retract','idleTime','toolChangeTime'],
  slot:       ['toolDiameter','numTeeth','cuttingSpeed','feedPerTooth','lengthOfCut','depth','maxDepthPerPass','approach','retract','idleTime','toolChangeTime'],
  drilling:   ['toolDiameter','numTeeth','cuttingSpeed','feedPerTooth','depth','approach','idleTime','toolChangeTime'],
  contouring: ['toolDiameter','numTeeth','cuttingSpeed','feedPerTooth','lengthOfCut','depth','maxDepthPerPass','approach','retract','idleTime','toolChangeTime'],
};

function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-2 mb-3 mt-5">
      <span className="text-[10px] font-mono text-gray-500 tracking-widest uppercase">{children}</span>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  );
}

function FieldInput({ fieldKey, value, onChange }) {
  const meta = FIELD_META[fieldKey];
  if (!meta) return null;
  return (
    <div>
      <label className="block text-[11px] font-mono text-gray-500 mb-1.5">
        {meta.label}
        {meta.unit && <span className="text-emerald-400 ml-1">({meta.unit})</span>}
      </label>
      <input
        type="number"
        min={meta.min}
        max={meta.max}
        step={meta.step}
        value={value}
        onChange={e => onChange(fieldKey, e.target.value)}
        className="w-full bg-[#0d0f14] border border-white/15 text-gray-100 font-mono text-sm px-3 py-2 rounded-md outline-none focus:border-emerald-400/70 transition-colors"
      />
    </div>
  );
}

export default function InputPanel({ operation, params, onParamChange, onMaterialChange, onCalculate, onReset, error }) {
  const fields = OP_FIELDS[operation] || [];
  const rows = [];
  for (let i = 0; i < fields.length; i += 2) rows.push(fields.slice(i, i + 2));

  return (
    <div className="p-5">
      <SectionLabel>Material</SectionLabel>

      <div className="mb-3">
        <label className="block text-[11px] font-mono text-gray-500 mb-1.5">
          Material <span className="text-blue-400">(auto-fills speeds)</span>
        </label>
        <select
          value={params.material}
          onChange={e => onMaterialChange(e.target.value)}
          className="w-full bg-[#0d0f14] border border-white/15 text-gray-100 font-mono text-sm px-3 py-2 rounded-md outline-none focus:border-emerald-400/70"
        >
          {Object.entries(MATERIALS).map(([key, mat]) => (
            <option key={key} value={key}>{mat.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-blue-400/5 border border-blue-400/20 rounded-md px-3 py-2 text-[11px] font-mono text-blue-300 mb-2">
        Recommended for {MATERIALS[params.material]?.name}: Vc = {MATERIALS[params.material]?.cuttingSpeed} m/min,
        fz = {MATERIALS[params.material]?.feedPerTooth} mm/tooth
      </div>

      <SectionLabel>Tool & Cutting Parameters</SectionLabel>

      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={i} className={`grid gap-3 ${row.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {row.map(fieldKey => (
              <FieldInput
                key={fieldKey}
                fieldKey={fieldKey}
                value={params[fieldKey]}
                onChange={onParamChange}
              />
            ))}
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2 text-xs text-red-400 font-mono">
          {error}
        </div>
      )}

      <div className="mt-5 space-y-2">
        <button
          onClick={onCalculate}
          className="w-full bg-emerald-400 text-black font-bold text-sm py-3 rounded-lg hover:bg-emerald-300 active:scale-[0.99] transition-all"
        >
          CALCULATE MACHINING TIME
        </button>
        <button
          onClick={onReset}
          className="w-full bg-transparent border border-white/15 text-gray-500 font-semibold text-xs py-2.5 rounded-lg hover:border-red-400/40 hover:text-red-400 transition-all"
        >
          Reset to Defaults
        </button>
      </div>
    </div>
  );
}
