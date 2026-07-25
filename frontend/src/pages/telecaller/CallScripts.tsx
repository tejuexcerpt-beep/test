import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Search, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

const CallScripts: React.FC = () => {
  const [scripts, setScripts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'general', temperature: 'all', content: '' });
 const [situation, setSituation] = useState('');
const [generating, setGenerating] = useState(false);
  const fetchScripts = () =>
    api.get('/call-scripts').then((res) => { setScripts(res.data.data); setLoading(false); });

  useEffect(() => { fetchScripts(); }, []);

  const addScript = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/call-scripts', form);
      toast.success('Script added');
      setShowAdd(false);
      setForm({ title: '', category: 'general', temperature: 'all', content: '' });
      fetchScripts();
    } catch {
      toast.error('Failed to add script');
    }
  };

const generateWithAI = async () => {
  if (!situation.trim()) {
    toast.error('Describe the situation first');
    return;
  }
  setGenerating(true);
  try {
    const res = await api.post('/call-scripts/ai-generate', {
      situation,
      category: form.category,
      temperature: form.temperature,
    });
    setForm((f) => ({ ...f, content: res.data.data.draft }));
    toast.success('Draft generated — review and save');
  } catch {
    toast.error('AI generation failed');
  } finally {
    setGenerating(false);
  }
};




  // const filtered = scripts.filter((s) => s.title.toLowerCase().includes(search.toLowerCase()));

  const filtered = (scripts || []).filter((s) =>
  s.title?.toLowerCase().includes(search.toLowerCase())
);

  
  if (loading) return <Loader size={40} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Call Scripts</h1>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-1 text-sm">
          <Plus size={16} /> New Script
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search scripts..."
          className="input-field pl-9"
        />
      </div>

      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="card text-center py-12 text-gray-400">No scripts yet.</div>
        ) : (
          filtered.map((s) => (
            <div key={s._id} className="card space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-medium flex items-center gap-2"><BookOpen size={16} /> {s.title}</p>
                <div className="flex gap-2">
                  <Badge variant="info">{s.category}</Badge>
                  <Badge variant="default">{s.temperature}</Badge>
                </div>
              </div>
              <p className="text-sm text-gray-500 whitespace-pre-wrap">{s.content}</p>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="New Call Script">
        <form onSubmit={addScript} className="space-y-3">
          <input
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
              {['opening', 'objection_handling', 'closing', 'follow_up', 'general'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} className="input-field">
              {['all', 'hot', 'warm', 'cold'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>


<div className="space-y-2">
  <input
    value={situation}
    onChange={(e) => setSituation(e.target.value)}
    placeholder="Describe the situation, e.g. 'customer says too expensive'"
    className="input-field"
  />


  <button
    type="button"
    onClick={generateWithAI}
    disabled={generating}
    className="btn-secondary text-sm w-full"
  >
    {generating ? 'Generating...' : '✨ Generate with AI'}
  </button>
</div>


          <textarea
            required
            rows={6}
            placeholder="Script content..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full">Save Script</button>
        </form>
      </Modal>
    </div>
  );
};

export default CallScripts;