import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle } from 'lucide-react';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

const MyCourses: React.FC = () => {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/enrollments/my-courses').then(res => setEnrollments(res.data.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <Loader size={40}/>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Courses</h1>
      {enrollments.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-500 mb-4">You haven't enrolled in any courses yet.</p>
          <Link to="/student/catalog" className="btn-primary">Browse Catalog</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {enrollments.map((e) => (
            <div key={e._id} className="card p-0 overflow-hidden">
              <div className="aspect-video bg-gray-100 dark:bg-gray-800">
                {e.courseId?.thumbnail && <img src={e.courseId.thumbnail} className="w-full h-full object-cover"/>}
              </div>
              <div className="p-4">
                <p className="font-semibold mb-1">{e.courseId?.title}</p>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mb-2">
                  <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${e.progress}%` }}/>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{e.progress}%</span>
                  <Badge variant={e.status === 'completed' ? 'success' : 'info'}>{e.status}</Badge>
                </div>
                <Link to={`/student/learn/${e.courseId?._id}`} className="btn-primary w-full mt-3 text-sm flex items-center justify-center gap-2">
                  <PlayCircle size={16}/> {e.status === 'completed' ? 'Review' : 'Continue'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default MyCourses;
