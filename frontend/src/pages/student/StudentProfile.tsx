import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { User, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { RootState } from '../../store';
import { updateUser } from '../../store/slices/authSlice';

const StudentProfile: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const [form, setForm] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '', bio: '', designation: '', organization: '' });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (avatarFile) fd.append('avatar', avatarFile);
      const res = await api.put('/auth/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      dispatch(updateUser(res.data.data));
      toast.success('Profile updated!');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to update'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">My Profile</h1>
      <form onSubmit={handleSave} className="card space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 text-2xl font-bold overflow-hidden">
              {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover"/> : `${user?.firstName?.[0]}${user?.lastName?.[0]}`}
            </div>
            <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer">
              <Camera size={14} className="text-white"/>
              <input type="file" className="hidden" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}/>
            </label>
          </div>
          <div>
            <p className="font-semibold text-lg">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label-field">First Name</label><input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="input-field"/></div>
          <div><label className="label-field">Last Name</label><input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="input-field"/></div>
        </div>
        <div><label className="label-field">Bio</label><textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-field" rows={3}/></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label-field">Designation</label><input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="input-field"/></div>
          <div><label className="label-field">Organization</label><input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="input-field"/></div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Profile'}</button>
      </form>
    </div>
  );
};
export default StudentProfile;
