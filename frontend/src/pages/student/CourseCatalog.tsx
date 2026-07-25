import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';

interface Course { _id: string; title: string; thumbnail?: string; price: number; pricingType: string; rating: number; difficulty: string; category?: { name: string }; }
interface Category { _id: string; name: string; }

const CourseCatalog: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');

  useEffect(() => { api.get('/categories?limit=50').then(res => setCategories(res.data.data)); }, []);

  const fetchCourses = () => {
    setLoading(true);
    api.get('/courses', { params: { limit: 24, search, category, difficulty } })
      .then(res => setCourses(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, [category, difficulty]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Course Catalog</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Explore semiconductor engineering courses</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <form onSubmit={(e) => { e.preventDefault(); fetchCourses(); }} className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search VLSI, PCB, FPGA..." className="input-field pl-9" />
        </form>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field w-auto">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field w-auto">
          <option value="">All Levels</option>
          {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {loading ? <Loader size={40} /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {courses.map((c) => (
            <Link key={c._id} to={`/student/courses/${c._id}`} className="card hover:shadow-md transition-shadow group p-0 overflow-hidden">
              <div className="aspect-video bg-gray-100 dark:bg-gray-800 overflow-hidden">
                {c.thumbnail && <img src={c.thumbnail} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />}
              </div>
              <div className="p-4">
                <p className="text-xs text-primary-600 font-medium mb-1">{c.category?.name}</p>
                <h3 className="font-semibold text-sm line-clamp-2 mb-2">{c.title}</h3>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-yellow-500"><Star size={13} fill="currentColor" /> {c.rating?.toFixed(1) || 'New'}</span>
                  <span className="font-bold text-primary-600">{c.pricingType === 'free' ? 'Free' : `₹${c.price}`}</span>
                </div>
              </div>
            </Link>
          ))}
          {courses.length === 0 && <p className="text-gray-400 col-span-full text-center py-10">No courses found.</p>}
        </div>
      )}
    </div>
  );
};
export default CourseCatalog;
