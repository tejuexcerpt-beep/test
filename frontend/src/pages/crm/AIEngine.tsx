import { useState, useEffect, useRef } from 'react';
import {
  Sparkles, Brain, Gauge, MessageCircle,
  TrendingUp, TrendingDown, Minus, Lightbulb,
  ArrowRight, Zap, Loader2, Search, X,
  User, BookOpen, Ticket, CreditCard, Users,
} from 'lucide-react';
import api from '../../api/axios';

// ── Types ─────────────────────────────────────────────────────────────────────
type Tab = 'scoring' | 'insights' | 'sentiment';

interface ScoredLead {
  id: string; name: string; company: string;
  score: number; trend: 'up' | 'down' | 'flat';
  reason: string; status: string; temperature: string;
  phone?: string; email?: string; followUpDate?: string;
}
interface Insight {
  id: string; title: string; description: string;
  impact: 'high' | 'medium' | 'low'; type: 'action' | 'pattern' | 'risk';
  leads?: { id: string; name: string }[];
}
interface SentimentRow {
  contact: string; channel: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  snippet: string; time: string;
}
interface Summary {
  leadsScored: number; avgScore: number;
  activeInsights: number; positiveSentimentRate: string;
}
interface SearchResult {
  type: string; id: string; title: string;
  subtitle: string; meta: string; link: string;
}

// ── Style maps ────────────────────────────────────────────────────────────────
const IMPACT_STYLES: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-slate-100 text-slate-600',
};
const TYPE_ICON: Record<string, React.ReactNode> = {
  action: <Zap className="w-4 h-4" />,
  pattern: <TrendingUp className="w-4 h-4" />,
  risk: <TrendingDown className="w-4 h-4" />,
};
const SENTIMENT_STYLES: Record<string, string> = {
  positive: 'bg-emerald-100 text-emerald-700',
  neutral: 'bg-slate-100 text-slate-600',
  negative: 'bg-red-100 text-red-700',
};
const RESULT_ICON: Record<string, React.ReactNode> = {
  lead: <Users className="w-4 h-4" />,
  student: <User className="w-4 h-4" />,
  course: <BookOpen className="w-4 h-4" />,
  ticket: <Ticket className="w-4 h-4" />,
  payment: <CreditCard className="w-4 h-4" />,
};
const RESULT_COLOR: Record<string, string> = {
  lead: 'bg-indigo-100 text-indigo-600',
  student: 'bg-emerald-100 text-emerald-600',
  course: 'bg-violet-100 text-violet-600',
  ticket: 'bg-amber-100 text-amber-600',
  payment: 'bg-rose-100 text-rose-600',
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function scoreColor(s: number) {
  return s >= 75 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';
}
function Loading() {
  return (
    <div className="flex items-center justify-center h-48 text-slate-400">
      <Loader2 className="w-5 h-5 animate-spin mr-2" />Loading…
    </div>
  );
}
function Err({ msg }: { msg: string }) {
  return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm">{msg}</div>;
}
function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
      {icon}{label}
    </button>
  );
}
function SummaryCard({ label, value, icon, color, bg }: { label: string; value: string | number; icon: React.ReactNode; color: string; bg: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between">
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} ${color}`}>{icon}</div>
    </div>
  );
}

// ── AI Search Bar ─────────────────────────────────────────────────────────────
function AISearchBar() {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const doSearch = async () => {
    if (query.trim().length < 2) return;
    setSearching(true); setOpen(true);
    try {
      const r = await api.post('/ai-engine/search', { query });
      if (r.data.success) {
        setAnswer(r.data.data.answer);
        setResults(r.data.data.results);
      }
    } catch (e: any) {
      setAnswer(e.response?.data?.message || 'Search failed.');
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const clear = () => { setQuery(''); setResults([]); setAnswer(''); setOpen(false); };

  return (
    <div ref={ref} className="relative w-full max-w-2xl">
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && doSearch()}
          placeholder="Ask AI: search leads, students, courses, tickets, payments…"
          className="flex-1 text-sm bg-transparent outline-none placeholder-slate-400"
        />
        {query && <button onClick={clear} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>}
        <button
          onClick={doSearch}
          disabled={searching || query.trim().length < 2}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
        >
          {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          Search
        </button>
      </div>

      {/* Results dropdown */}
      {open && (answer || results.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
          {/* AI answer */}
          {answer && (
            <div className="flex items-start gap-2 px-4 py-3 bg-indigo-50 border-b border-indigo-100">
              <Sparkles className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
              <p className="text-sm text-indigo-800">{answer}</p>
            </div>
          )}
          {/* Result rows */}
          {results.length > 0 && (
            <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
              {results.map((r, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${RESULT_COLOR[r.type] ?? 'bg-slate-100 text-slate-600'}`}>
                    {RESULT_ICON[r.type] ?? <Search className="w-4 h-4" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{r.title}</p>
                    <p className="text-xs text-slate-500 truncate">{r.subtitle}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 capitalize">{r.type}</span>
                </div>
              ))}
            </div>
          )}
          {results.length === 0 && !searching && (
            <div className="px-4 py-5 text-center text-sm text-slate-400">No matching records found.</div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Root component ────────────────────────────────────────────────────────────
export default function AIEngine() {
  const [tab, setTab] = useState<Tab>('scoring');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [scoredLeads, setScoredLeads] = useState<ScoredLead[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [sentimentRows, setSentimentRows] = useState<SentimentRow[]>([]);

  useEffect(() => {
    api.get('/ai-engine/data')
      .then(r => {
        if (!r.data.success) throw new Error(r.data.message);
        const d = r.data.data;
        setSummary(d.summary);
        setScoredLeads(d.scoredLeads);
        setInsights(d.insights);
        setSentimentRows(d.sentimentRows);
      })
      .catch(e => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AI Engine</h1>
            <p className="text-sm text-slate-500">Predictive scoring, insights, and sentiment — powered by your real CRM data.</p>
          </div>
        </div>
        <div className="sm:ml-auto">
          <AISearchBar />
        </div>
      </div>

      {/* Summary cards */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 h-20 animate-pulse" />)}
        </div>
      ) : error ? <Err msg={error} /> : summary ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          <SummaryCard label="Leads Scored"       value={summary.leadsScored}           icon={<Gauge className="w-5 h-5" />}             color="text-indigo-600" bg="bg-indigo-100" />
          <SummaryCard label="Avg Score"           value={summary.avgScore}              icon={<Brain className="w-5 h-5" />}             color="text-violet-600" bg="bg-violet-100" />
          <SummaryCard label="Active Insights"     value={summary.activeInsights}        icon={<Lightbulb className="w-5 h-5" />}         color="text-amber-600"  bg="bg-amber-100" />
          <SummaryCard label="Positive Sentiment"  value={summary.positiveSentimentRate} icon={<MessageCircle className="w-5 h-5" />} color="text-emerald-600" bg="bg-emerald-100" />
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        <TabButton active={tab === 'scoring'}   onClick={() => setTab('scoring')}   icon={<Gauge className="w-4 h-4" />}             label="Predictive Scoring" />
        <TabButton active={tab === 'insights'}  onClick={() => setTab('insights')}  icon={<Lightbulb className="w-4 h-4" />}         label="AI Insights" />
        <TabButton active={tab === 'sentiment'} onClick={() => setTab('sentiment')} icon={<MessageCircle className="w-4 h-4" />} label="Sentiment Analysis" />
      </div>

      {loading ? <Loading /> : error ? null : (
        <>
          {tab === 'scoring'   && <ScoringTab leads={scoredLeads} />}
          {tab === 'insights'  && <InsightsTab insights={insights} />}
          {tab === 'sentiment' && <SentimentTab rows={sentimentRows} />}
        </>
      )}
    </div>
  );
}

// ── Scoring Tab ───────────────────────────────────────────────────────────────
function ScoringTab({ leads }: { leads: ScoredLead[] }) {
  const [search, setSearch] = useState('');
  const filtered = leads.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.status.toLowerCase().includes(search.toLowerCase()) ||
    l.temperature.toLowerCase().includes(search.toLowerCase())
  );

  if (leads.length === 0) {
    return <div className="p-10 text-center text-slate-400 text-sm">No leads to score yet. Add leads in the pipeline first.</div>;
  }

  return (
    <div className="space-y-3">
      <input
        type="text" placeholder="Filter by name, status, temperature…"
        value={search} onChange={e => setSearch(e.target.value)}
        className="w-full sm:w-72 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
      />
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs text-slate-500 uppercase tracking-wide">
              <th className="px-5 py-3 font-medium">Lead</th>
              <th className="px-5 py-3 font-medium">AI Score</th>
              <th className="px-5 py-3 font-medium">Trend</th>
              <th className="px-5 py-3 font-medium">Temperature</th>
              <th className="px-5 py-3 font-medium">Why this score</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors">
                <td className="px-5 py-4">
                  <p className="font-medium text-slate-900">{l.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{l.status.replace('_', ' ')}</p>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${l.score}%`, backgroundColor: scoreColor(l.score) }} />
                    </div>
                    <span className="text-sm font-semibold tabular-nums" style={{ color: scoreColor(l.score) }}>{l.score}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  {l.trend === 'up'   && <TrendingUp   className="w-4 h-4 text-emerald-600" />}
                  {l.trend === 'down' && <TrendingDown  className="w-4 h-4 text-red-500" />}
                  {l.trend === 'flat' && <Minus         className="w-4 h-4 text-slate-400" />}
                </td>
                <td className="px-5 py-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${l.temperature === 'hot' ? 'bg-red-100 text-red-700' : l.temperature === 'warm' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                    {l.temperature}
                  </span>
                </td>
                <td className="px-5 py-4 text-slate-500 text-xs max-w-xs">{l.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-6 text-center text-slate-400 text-sm">No leads match your filter.</div>
        )}
      </div>
    </div>
  );
}

// ── Insights Tab ──────────────────────────────────────────────────────────────
function InsightsTab({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-400 text-sm">
        No insights yet — they generate automatically once you have lead data.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {insights.map(i => (
        <div key={i.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between">
            <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              {TYPE_ICON[i.type]}
            </span>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${IMPACT_STYLES[i.impact]}`}>
              {i.impact} impact
            </span>
          </div>
          <h3 className="font-semibold text-slate-900 mt-3 text-sm">{i.title}</h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{i.description}</p>

          {/* Affected leads if present */}
          {i.leads && i.leads.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {i.leads.slice(0, 4).map(l => (
                <span key={l.id} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{l.name}</span>
              ))}
              {i.leads.length > 4 && (
                <span className="text-xs text-slate-400">+{i.leads.length - 4} more</span>
              )}
            </div>
          )}

          <button className="flex items-center gap-1 text-xs font-medium text-indigo-600 mt-3 hover:gap-2 transition-all">
            View details <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Sentiment Tab ─────────────────────────────────────────────────────────────
function SentimentTab({ rows }: { rows: SentimentRow[] }) {
  const [filter, setFilter] = useState<'all' | 'positive' | 'neutral' | 'negative'>('all');

  const filtered = filter === 'all' ? rows : rows.filter(r => r.sentiment === filter);

  const pos = rows.filter(r => r.sentiment === 'positive').length;
  const neg = rows.filter(r => r.sentiment === 'negative').length;
  const neu = rows.filter(r => r.sentiment === 'neutral').length;

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-400 text-sm">
        No sentiment data yet. Sentiment is derived from lead activity notes and ticket call histories.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sentiment breakdown bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-xs text-slate-500 mb-3">Sentiment breakdown across {rows.length} interactions</p>
        <div className="flex rounded-full overflow-hidden h-3">
          <div className="bg-emerald-500 transition-all" style={{ width: `${(pos / rows.length) * 100}%` }} title={`Positive: ${pos}`} />
          <div className="bg-slate-300 transition-all" style={{ width: `${(neu / rows.length) * 100}%` }} title={`Neutral: ${neu}`} />
          <div className="bg-red-400 transition-all" style={{ width: `${(neg / rows.length) * 100}%` }} title={`Negative: ${neg}`} />
        </div>
        <div className="flex gap-4 mt-2.5 text-xs text-slate-500">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />{pos} positive</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300 inline-block" />{neu} neutral</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" />{neg} negative</span>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2">
        {(['all', 'positive', 'neutral', 'negative'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Rows */}
      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-50">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-sm">No {filter} interactions found.</div>
        ) : filtered.map((s, i) => (
          <div key={i} className="flex items-start justify-between px-5 py-4 hover:bg-slate-50/60 transition-colors">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-slate-900 text-sm">{s.contact}</p>
                <span className="text-xs text-slate-400">via {s.channel}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${SENTIMENT_STYLES[s.sentiment]}`}>
                  {s.sentiment}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5 italic">"{s.snippet}"</p>
            </div>
            <span className="text-xs text-slate-400 shrink-0 ml-4 whitespace-nowrap">{s.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
