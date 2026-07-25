import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Award, Flame, Zap, Video, PlayCircle } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const StudentDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => { api.get('/dashboard/student').then(res => setData(res.data.data)); }, []);
  if (!data) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.firstName}! 👋</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Continue your semiconductor learning journey</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Enrolled Courses" value={data.stats.totalEnrolled} icon={BookOpen} />
        <StatCard label="Completed" value={data.stats.completed} icon={Award} />
        <StatCard label="XP Points" value={data.stats.xpPoints} icon={Zap} color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" />
        <StatCard label="Streak" value={`${data.stats.streak} days`} icon={Flame} color="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h3 className="font-semibold mb-4">Continue Learning</h3>
          <div className="space-y-3">
            {data.enrollments.slice(0, 5).map((e: any) => (
              <Link key={e._id} to={`/student/learn/${e.courseId._id}`} className="card flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden flex-shrink-0">
                  {e.courseId?.thumbnail && <img src={e.courseId.thumbnail} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{e.courseId?.title}</p>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 mt-2">
                    <div className="bg-primary-600 h-1.5 rounded-full" style={{ width: `${e.progress}%` }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{e.progress}% complete</p>
                </div>
                <PlayCircle className="text-primary-600 flex-shrink-0" size={28} />
              </Link>
            ))}
            {data.enrollments.length === 0 && (
              <div className="card text-center py-10">
                <p className="text-gray-500 mb-3">You haven't enrolled in any courses yet.</p>
                <Link to="/student/catalog" className="btn-primary inline-block">Browse Courses</Link>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Video size={18}/> Upcoming Live Sessions</h3>
          <div className="space-y-3">
            {data.upcomingSessions.length === 0 ? (
              <p className="text-sm text-gray-400">No upcoming sessions.</p>
            ) : data.upcomingSessions.map((s: any) => (
              <div key={s._id} className="card">
                <p className="font-medium text-sm">{s.title}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(s.scheduledAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default StudentDashboard;
