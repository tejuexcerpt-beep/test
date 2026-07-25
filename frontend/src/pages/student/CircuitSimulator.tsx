import React, { useEffect, useRef, useState } from 'react';
import { Cpu, Trash2, ZoomIn, ZoomOut, RotateCcw, Play } from 'lucide-react';

type ComponentType = 'resistor' | 'capacitor' | 'inductor' | 'voltage_source' | 'led' | 'ground' | 'wire' | 'and_gate' | 'or_gate' | 'not_gate' | 'nand_gate' | 'nor_gate' | 'xor_gate' | 'flip_flop';

interface CircuitComponent {
  id: string;
  type: ComponentType;
  x: number;
  y: number;
  label: string;
  value?: string;
  color?: string;
}

const COLORS: Record<ComponentType, string> = {
  resistor: '#f59e0b', capacitor: '#10b981', inductor: '#6366f1', voltage_source: '#ec4899',
  led: '#ef4444', ground: '#64748b', wire: '#6b7280',
  and_gate: '#8b5cf6', or_gate: '#06b6d4', not_gate: '#f97316', nand_gate: '#a855f7',
  nor_gate: '#0ea5e9', xor_gate: '#14b8a6', flip_flop: '#3b82f6',
};

const COMPONENT_DEFS: { type: ComponentType; label: string; category: string }[] = [
  { type: 'resistor', label: 'Resistor', category: 'Analog' },
  { type: 'capacitor', label: 'Capacitor', category: 'Analog' },
  { type: 'inductor', label: 'Inductor', category: 'Analog' },
  { type: 'voltage_source', label: 'Voltage Source', category: 'Analog' },
  { type: 'led', label: 'LED', category: 'Analog' },
  { type: 'ground', label: 'Ground', category: 'Analog' },
  { type: 'and_gate', label: 'AND Gate', category: 'Logic' },
  { type: 'or_gate', label: 'OR Gate', category: 'Logic' },
  { type: 'not_gate', label: 'NOT Gate', category: 'Logic' },
  { type: 'nand_gate', label: 'NAND Gate', category: 'Logic' },
  { type: 'nor_gate', label: 'NOR Gate', category: 'Logic' },
  { type: 'xor_gate', label: 'XOR Gate', category: 'Logic' },
  { type: 'flip_flop', label: 'D Flip-Flop', category: 'Sequential' },
];

const drawComponent = (ctx: CanvasRenderingContext2D, comp: CircuitComponent, selected: boolean) => {
  const { x, y, type, label, value, color } = comp;
  const c = color || COLORS[type];
  ctx.save();
  ctx.translate(x, y);

  if (selected) {
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(99,102,241,0.15)';
    ctx.fill();
  }

  ctx.fillStyle = c;
  ctx.strokeStyle = selected ? '#6366f1' : '#374151';
  ctx.lineWidth = selected ? 2.5 : 1.5;

  switch (type) {
    case 'resistor':
      ctx.fillRect(-20, -10, 40, 20);
      ctx.strokeRect(-20, -10, 40, 20);
      ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-20, 0); ctx.strokeStyle = '#374151'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(28, 0); ctx.stroke();
      break;
    case 'capacitor':
      ctx.lineWidth = 3;
      ctx.strokeStyle = c;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-4, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-4, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -14); ctx.lineTo(4, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(18, 0); ctx.stroke();
      break;
    case 'inductor':
      ctx.strokeStyle = c; ctx.lineWidth = 2;
      [-12, -4, 4, 12].forEach((bx) => {
        ctx.beginPath(); ctx.arc(bx, 0, 8, Math.PI, 0); ctx.stroke();
      });
      break;
    case 'voltage_source':
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'white'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('V', 0, 1);
      break;
    case 'led':
      ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-14, 12); ctx.lineTo(14, 0); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -12); ctx.lineTo(14, 12); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
      break;
    case 'ground':
      [0, 1, 2].forEach(i => {
        const w = 20 - i * 6;
        ctx.beginPath(); ctx.moveTo(-w, i * 6); ctx.lineTo(w, i * 6); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 0); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5; ctx.stroke();
      break;
    case 'and_gate': case 'nand_gate':
      ctx.beginPath(); ctx.moveTo(-20, -16); ctx.lineTo(0, -16); ctx.arcTo(20, -16, 20, 0, 16); ctx.arcTo(20, 16, 0, 16, 16); ctx.lineTo(-20, 16); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5; ctx.stroke();
      if (type === 'nand_gate') { ctx.beginPath(); ctx.arc(24, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      break;
    case 'or_gate': case 'nor_gate':
      ctx.beginPath(); ctx.moveTo(-20, -16); ctx.quadraticCurveTo(0, -16, 20, 0); ctx.quadraticCurveTo(0, 16, -20, 16); ctx.quadraticCurveTo(-10, 0, -20, -16); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5; ctx.stroke();
      if (type === 'nor_gate') { ctx.beginPath(); ctx.arc(24, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      break;
    case 'not_gate':
      ctx.beginPath(); ctx.moveTo(-16, -14); ctx.lineTo(16, 0); ctx.lineTo(-16, 14); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(20, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    case 'xor_gate':
      ctx.beginPath(); ctx.moveTo(-24, -16); ctx.quadraticCurveTo(-14, 0, -24, 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, -16); ctx.quadraticCurveTo(0, -16, 20, 0); ctx.quadraticCurveTo(0, 16, -20, 16); ctx.quadraticCurveTo(-10, 0, -20, -16); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.5; ctx.stroke();
      break;
    case 'flip_flop':
      ctx.fillStyle = c; ctx.fillRect(-22, -22, 44, 44); ctx.strokeStyle = '#374151'; ctx.strokeRect(-22, -22, 44, 44);
      ctx.fillStyle = 'white'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('D FF', 0, 0);
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.stroke();
  }

  ctx.fillStyle = '#1f2937'; ctx.font = '10px Inter, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, 0, 36);
  if (value) ctx.fillText(value, 0, 47);

  ctx.restore();
};

const CircuitSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [components, setComponents] = useState<CircuitComponent[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [simLog, setSimLog] = useState<string[]>(['Simulator ready. Add components from the left panel.']);
  const [activeCategory, setActiveCategory] = useState('Analog');

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background grid
    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? '#111827' : '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);
    const gridSize = 30;
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 0.5;
    const startX = Math.floor(-pan.x / zoom / gridSize) * gridSize;
    const startY = Math.floor(-pan.y / zoom / gridSize) * gridSize;
    const endX = startX + canvas.width / zoom + gridSize;
    const endY = startY + canvas.height / zoom + gridSize;
    for (let gx = startX; gx < endX; gx += gridSize) {
      ctx.beginPath(); ctx.moveTo(gx, startY); ctx.lineTo(gx, endY); ctx.stroke();
    }
    for (let gy = startY; gy < endY; gy += gridSize) {
      ctx.beginPath(); ctx.moveTo(startX, gy); ctx.lineTo(endX, gy); ctx.stroke();
    }
    components.forEach(comp => drawComponent(ctx, comp, comp.id === selectedId));
    ctx.restore();
  };

  useEffect(() => { draw(); }, [components, selectedId, zoom, pan]);
  useEffect(() => {
    const resize = () => { const canvas = canvasRef.current; if (canvas) { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; draw(); } };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const addComponent = (type: ComponentType) => {
    const newComp: CircuitComponent = {
      id: `${type}-${Date.now()}`,
      type,
      x: 200 + Math.random() * 200,
      y: 150 + Math.random() * 150,
      label: COMPONENT_DEFS.find(c => c.type === type)?.label || type,
      value: type === 'resistor' ? '1kΩ' : type === 'capacitor' ? '100µF' : type === 'voltage_source' ? '5V' : undefined,
    };
    setComponents(prev => [...prev, newComp]);
    setSelectedId(newComp.id);
    setSimLog(prev => [`Added ${newComp.label}`, ...prev.slice(0, 9)]);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left - pan.x) / zoom;
    const my = (e.clientY - rect.top - pan.y) / zoom;
    const hit = components.find(c => Math.hypot(c.x - mx, c.y - my) < 30);
    if (hit) {
      setSelectedId(hit.id);
      setDragging({ id: hit.id, offsetX: mx - hit.x, offsetY: my - hit.y });
    } else {
      setSelectedId(null);
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (dragging) {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left - pan.x) / zoom;
      const my = (e.clientY - rect.top - pan.y) / zoom;
      setComponents(prev => prev.map(c => c.id === dragging.id ? { ...c, x: mx - dragging.offsetX, y: my - dragging.offsetY } : c));
    } else if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
  };

  const handleMouseUp = () => { setDragging(null); setIsPanning(false); };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setZoom(z => Math.min(3, Math.max(0.3, z - e.deltaY * 0.001)));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setComponents(prev => prev.filter(c => c.id !== selectedId));
    setSelectedId(null);
    setSimLog(prev => ['Component deleted', ...prev.slice(0, 9)]);
  };

  const runSimulation = () => {
    const gates = components.filter(c => ['and_gate', 'or_gate', 'not_gate', 'nand_gate', 'nor_gate', 'xor_gate'].includes(c.type));
    const analog = components.filter(c => ['resistor', 'capacitor', 'voltage_source'].includes(c.type));
    const vs = analog.find(c => c.type === 'voltage_source');
    const rs = analog.filter(c => c.type === 'resistor');
    const logs: string[] = ['⚡ Simulation Running...'];
    if (vs) { const totalR = rs.reduce((s, r) => s + 1000, 0); const V = parseFloat(vs.value || '5'); if (totalR > 0) { logs.push(`V = ${V}V, R_total = ${totalR}Ω, I = ${(V / totalR * 1000).toFixed(2)}mA`); } }
    gates.forEach(g => logs.push(`${g.label}: Output depends on input signals`));
    if (components.length === 0) logs.push('No components in circuit.');
    logs.push('✅ Simulation complete.');
    setSimLog(logs);
  };

  const categories = ['Analog', 'Logic', 'Sequential'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Cpu size={24}/> Circuit & Logic Simulator</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Drag, drop, and simulate semiconductor components</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="btn-secondary p-2"><ZoomIn size={18}/></button>
          <button onClick={() => setZoom(z => Math.max(0.3, z - 0.2))} className="btn-secondary p-2"><ZoomOut size={18}/></button>
          <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="btn-secondary p-2"><RotateCcw size={18}/></button>
          <button onClick={runSimulation} className="btn-primary flex items-center gap-2"><Play size={16}/> Simulate</button>
        </div>
      </div>

      <div className="flex gap-4 h-[70vh]">
        {/* Component Palette */}
        <div className="w-48 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden flex-shrink-0">
          <div className="flex border-b border-gray-200 dark:border-gray-800">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`flex-1 py-2 text-xs font-medium ${activeCategory === cat ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {COMPONENT_DEFS.filter(c => c.category === activeCategory).map(def => (
              <button
                key={def.type}
                onClick={() => addComponent(def.type)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 flex items-center gap-2 transition-colors"
              >
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[def.type] }}/>
                {def.label}
              </button>
            ))}
          </div>
          {selectedId && (
            <div className="p-2 border-t border-gray-200 dark:border-gray-800">
              <button onClick={deleteSelected} className="w-full btn-danger text-xs flex items-center justify-center gap-1 py-1.5">
                <Trash2 size={14}/> Delete
              </button>
            </div>
          )}
        </div>

        {/* Canvas */}
        <div className="flex-1 flex flex-col gap-2">
          <canvas
            ref={canvasRef}
            className="flex-1 rounded-xl border border-gray-200 dark:border-gray-800 cursor-crosshair"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
            style={{ touchAction: 'none' }}
          />
          {/* Sim Log */}
          <div className="bg-gray-900 dark:bg-black rounded-xl p-3 h-28 overflow-y-auto font-mono text-xs">
            {simLog.map((line, i) => (
              <div key={i} className={`leading-5 ${i === 0 ? 'text-green-400' : 'text-gray-400'}`}>{line}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default CircuitSimulator;
