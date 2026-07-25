import React, { useState } from 'react';
import { Check } from 'lucide-react';

const tasks = [
  { id: 1, title: 'Review VLSI Design Course content', priority: 'high', status: 'pending' },
  { id: 2, title: 'Grade PCB Design assignments', priority: 'medium', status: 'pending' },
  { id: 3, title: 'Update Embedded Systems module', priority: 'low', status: 'done' },
];

const SubUserTasks: React.FC = () => {
  const [items, setItems] = useState(tasks);
  const toggle = (id: number) => setItems(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'done' ? 'pending' : 'done' } : t));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Tasks</h1>
      <div className="card">
        <div className="space-y-3">
          {items.map(t => (
            <div key={t.id} className={`flex items-center gap-3 p-3 rounded-lg border ${t.status === 'done' ? 'border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-900/10' : 'border-gray-200 dark:border-gray-700'}`}>
              <button onClick={() => toggle(t.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${t.status === 'done' ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                {t.status === 'done' && <Check size={12} className="text-white"/>}
              </button>
              <span className={`flex-1 text-sm ${t.status === 'done' ? 'line-through text-gray-400' : ''}`}>{t.title}</span>
              <span className={`badge ${t.priority === 'high' ? 'bg-red-100 text-red-600' : t.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-600'}`}>{t.priority}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default SubUserTasks;
