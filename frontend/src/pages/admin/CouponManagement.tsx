import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

interface Coupon { _id: string; code: string; discountType: string; discountValue: number; status: string; usageCount: number; usageLimit?: number; }

const CouponManagement: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ code: '', discountType: 'percentage', discountValue: 10, usageLimit: 100, status: 'active' });

  const fetchCoupons = () => api.get('/coupons').then(res => { setCoupons(res.data.data); setLoading(false); });
  useEffect(() => { fetchCoupons(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      toast.success('Coupon created');
      setShowCreate(false);
      fetchCoupons();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const columns: Column<Coupon>[] = [
    { header: 'Code', accessor: (r) => <span className="font-mono font-semibold">{r.code}</span> },
    { header: 'Discount', accessor: (r) => r.discountType === 'percentage' ? `${r.discountValue}%` : `₹${r.discountValue}` },
    { header: 'Usage', accessor: (r) => `${r.usageCount}/${r.usageLimit || '∞'}` },
    { header: 'Status', accessor: (r) => <Badge variant={r.status === 'active' ? 'success' : 'default'}>{r.status}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Coupon & Discount Engine</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Create and manage promotional coupons</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={18} /> New Coupon</button>
      </div>
      <DataTable columns={columns} data={coupons} loading={loading} emptyMessage="No coupons yet." />

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Coupon">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Coupon Code (e.g. WELCOME20)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="input-field">
              <option value="percentage">Percentage</option>
              <option value="flat">Flat Amount</option>
            </select>
            <input type="number" placeholder="Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} className="input-field" />
          </div>
          <input type="number" placeholder="Usage Limit" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })} className="input-field" />
          <button type="submit" className="btn-primary w-full">Create Coupon</button>
        </form>
      </Modal>
    </div>
  );
};
export default CouponManagement;
