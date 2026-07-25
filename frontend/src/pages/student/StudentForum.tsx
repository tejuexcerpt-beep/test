import React, { useEffect, useState } from 'react';
import { MessageSquare, Plus, ThumbsUp, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

const StudentForum: React.FC = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', type: 'question' });
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [reply, setReply] = useState('');

  const fetchPosts = () => api.get('/forum?limit=20').then(res => { setPosts(res.data.data); setLoading(false); });
  useEffect(() => { fetchPosts(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/forum', form);
      toast.success('Post created');
      setShowCreate(false);
      setForm({ title: '', content: '', type: 'question' });
      fetchPosts();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <Loader size={40}/>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Discussion Forum</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Ask questions, share knowledge, collaborate</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={18}/> New Post</button>
      </div>

      {selectedPost ? (
        <div className="card space-y-4">
          <button onClick={() => setSelectedPost(null)} className="btn-secondary text-sm">← Back</button>
          <h2 className="text-xl font-bold">{selectedPost.title}</h2>
          <p className="text-gray-600 dark:text-gray-400">{selectedPost.content}</p>
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Replies</h3>
            {selectedPost.replies?.map((r: any, i: number) => (
              <div key={i} className="flex gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-xs flex-shrink-0">U</div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2 text-sm flex-1">{r.content}</div>
              </div>
            ))}
            <div className="flex gap-2 mt-4">
              <input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a reply..." className="input-field flex-1" />
              <button onClick={() => { toast.success('Reply posted'); setReply(''); }} className="btn-primary">Reply</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.length === 0 ? (
            <div className="card text-center py-16 text-gray-500">No discussions yet. Start one!</div>
          ) : posts.map(post => (
            <div key={post._id} onClick={() => setSelectedPost(post)} className="card cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold flex-shrink-0">
                  {post.userId?.firstName?.[0] || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={post.type === 'question' ? 'info' : 'default'}>{post.type}</Badge>
                    {post.isResolved && <Badge variant="success">Resolved</Badge>}
                    <h3 className="font-semibold text-sm">{post.title}</h3>
                  </div>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">{post.content}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><ThumbsUp size={12}/> {post.likes?.length || 0}</span>
                    <span className="flex items-center gap-1"><MessageSquare size={12}/> {post.replies?.length || 0}</span>
                    <span className="flex items-center gap-1"><Eye size={12}/> {post.views || 0}</span>
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Forum Post">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
          <textarea required placeholder="Describe your question or topic..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field" rows={5} />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
            {['question', 'discussion', 'resource'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <button type="submit" className="btn-primary w-full">Post</button>
        </form>
      </Modal>
    </div>
  );
};
export default StudentForum;
