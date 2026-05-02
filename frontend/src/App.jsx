import { useState } from 'react';
import OperationSelector from './components/OperationSelector';
import InputPanel from './components/InputPanel';
import ResultsPanel from './components/ResultsPanel';
import { MATERIALS, DEFAULT_PARAMS } from './data/machiningData';
import { calculateMachiningTime } from './utils/calculations';

export default function App() {
  const [operation, setOperation]   = useState('facing');
  const [params, setParams]         = useState({ ...DEFAULT_PARAMS });
  const [results, setResults]       = useState(null);
  const [history, setHistory]       = useState(() =>
    JSON.parse(localStorage.getItem('vmc_history') || '[]')
  );
  const [machineRate, setMachineRate] = useState(1500);
  const [error, setError]           = useState('');

  // Auto-fill speeds when material changes
  const handleMaterialChange = (matKey) => {
    const mat = MATERIALS[matKey];
    setParams(prev => ({
      ...prev,
      material: matKey,
      cuttingSpeed: mat.cuttingSpeed,
      feedPerTooth: mat.feedPerTooth,
    }));
    setResults(null);
    setError('');
  };

  const handleParamChange = (key, value) => {
    setParams(prev => ({ ...prev, [key]: parseFloat(value) || 0 }));
  };

  const handleCalculate = () => {
    setError('');
    try {
      const res = calculateMachiningTime(operation, params);
      setResults(res);
    } catch (e) {
      setError('Calculation error: ' + e.message);
    }
  };

  const handleReset = () => {
    setParams({ ...DEFAULT_PARAMS });
    setResults(null);
    setError('');
  };

  const handleSave = () => {
    if (!results) return;
    const entry = {
      id: Date.now(),
      operation,
      material: MATERIALS[params.material]?.name,
      params: { ...params },
      results: { ...results },
      machineRate,
      savedAt: new Date().toLocaleTimeString(),
    };
    const updated = [...history, entry].slice(-10);
    setHistory(updated);
    localStorage.setItem('vmc_history', JSON.stringify(updated));
  };

  const handleOperationChange = (op) => {
    setOperation(op);
    setResults(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-gray-100 font-sans">
      {/* Top Bar */}
      <header className="bg-[#151820] border-b border-white/10 px-6 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center font-bold text-black text-sm">
          VMC
        </div>
        <h1 className="font-bold text-base tracking-tight">Machining Time Calculator</h1>
        <span className="ml-2 text-xs bg-emerald-400/10 text-emerald-400 border border-emerald-400/25 px-2 py-0.5 rounded font-mono">
          v2.0
        </span>
        <span className="ml-auto text-xs text-gray-500 font-mono hidden sm:block">
          VERTICAL MACHINING CENTER
        </span>
      </header>

      {/* Operation Selector */}
      <OperationSelector selected={operation} onChange={handleOperationChange} />

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-110px)]">
        <div className="border-r border-white/10 overflow-y-auto">
          <InputPanel
            operation={operation}
            params={params}
            onParamChange={handleParamChange}
            onMaterialChange={handleMaterialChange}
            onCalculate={handleCalculate}
            onReset={handleReset}
            error={error}
          />
        </div>
        <div className="bg-[#1c2030] overflow-y-auto">
          <ResultsPanel
            results={results}
            params={params}
            operation={operation}
            machineRate={machineRate}
            onRateChange={setMachineRate}
            onSave={handleSave}
            history={history}
          />
        </div>
      </div>
    </div>
  );
}
