import React, { useEffect, useState } from 'react';
import { ListTodo, BookOpen } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';

const SubUserDashboard: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  useEffect(() => { api.get('/courses?limit=5').then(res => setCourses(res.data.data)).catch(() => {}); }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Sub-Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Assigned Courses" value={courses.length} icon={BookOpen}/>
        <StatCard label="Pending Tasks" value={3} icon={ListTodo} color="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"/>
      </div>
      <div className="card">
        <h3 className="font-semibold mb-3">Recent Courses</h3>
        <div className="space-y-2">
          {courses.map(c => (
            <div key={c._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
              <p className="text-sm font-medium">{c.title}</p>
              <span className="badge bg-primary-100 dark:bg-primary-900/30 text-primary-600">{c.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default SubUserDashboard;
