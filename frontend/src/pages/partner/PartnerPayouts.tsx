// import React, { useEffect, useState } from 'react';
// import { DollarSign, Wallet, Calendar, TrendingUp, Banknote } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import Loader from '../../components/common/Loader';
// import StatCard from '../../components/common/StatCard';
// import Badge from '../../components/common/Badge';

// interface PayoutData {
//   pending: number;
//   paidThisMonth: number;
//   totalEarned: number;
//   nextPayoutDate: string;
//   bankDetails: {
//     accountName: string;
//     accountNumber: string;
//     ifscCode: string;
//     bankName: string;
//   };
//   transactions: {
//     _id: string;
//     amount: number;
//     status: string;
//     date: string;
//     description: string;
//   }[];
// }

// const PartnerPayouts: React.FC = () => {
//   const [data, setData] = useState<PayoutData | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchPayouts = async () => {
//       try {
//         const res = await api.get('/partner/payouts');
//         setData(res.data.data);
//       } catch (err) {
//         toast.error('Failed to fetch payout data');
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchPayouts();
//   }, []);

//   if (loading) return <Loader size={48} />;
//   if (!data) return (
//     <div className="text-center py-12 text-gray-500">
//       <Wallet size={48} className="mx-auto mb-4 opacity-30" />
//       <p>No payout data available</p>
//     </div>
//   );

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div>
//         <h1 className="text-2xl font-bold flex items-center gap-2">
//           <DollarSign size={24} className="text-primary-600" />
//           Payout Management
//         </h1>
//         <p className="text-gray-500 dark:text-gray-400 text-sm">
//           Track your earnings and manage payout details
//         </p>
//       </div>

//       {/* Stats */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         <StatCard 
//           label="Total Earned" 
//           value={`₹${data.totalEarned.toLocaleString()}`} 
//           icon={TrendingUp} 
//           color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
//         />
//         <StatCard 
//           label="Pending Payout" 
//           value={`₹${data.pending.toLocaleString()}`} 
//           icon={Clock} 
//           color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
//         />
//         <StatCard 
//           label="Paid This Month" 
//           value={`₹${data.paidThisMonth.toLocaleString()}`} 
//           icon={Calendar} 
//           color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
//         />
//         <StatCard 
//           label="Next Payout" 
//           value={data.nextPayoutDate ? new Date(data.nextPayoutDate).toLocaleDateString() : '—'} 
//           icon={Banknote} 
//           color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
//         />
//       </div>

//       {/* Bank Details */}
//       <div className="card">
//         <h3 className="font-semibold mb-4 flex items-center gap-2">
//           <Wallet size={18} className="text-primary-600" />
//           Bank Details
//         </h3>
//         {data.bankDetails?.accountNumber ? (
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
//             <div>
//               <p className="text-gray-500">Account Name</p>
//               <p className="font-medium">{data.bankDetails.accountName || '—'}</p>
//             </div>
//             <div>
//               <p className="text-gray-500">Account Number</p>
//               <p className="font-medium">{data.bankDetails.accountNumber || '—'}</p>
//             </div>
//             <div>
//               <p className="text-gray-500">IFSC Code</p>
//               <p className="font-medium">{data.bankDetails.ifscCode || '—'}</p>
//             </div>
//             <div>
//               <p className="text-gray-500">Bank Name</p>
//               <p className="font-medium">{data.bankDetails.bankName || '—'}</p>
//             </div>
//           </div>
//         ) : (
//           <p className="text-gray-400 text-sm">No bank details added yet.</p>
//         )}
//         <button className="btn-primary text-sm mt-4">Update Bank Details</button>
//       </div>

//       {/* Transaction History */}
//       <div className="card">
//         <h3 className="font-semibold mb-4">Transaction History</h3>
//         {data.transactions?.length === 0 ? (
//           <p className="text-gray-400 text-sm text-center py-6">No transactions yet</p>
//         ) : (
//           <div className="space-y-3">
//             {data.transactions?.map((tx) => (
//               <div key={tx._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
//                 <div>
//                   <p className="text-sm font-medium">{tx.description || 'Payout'}</p>
//                   <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleDateString()}</p>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <span className={`font-semibold ${tx.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
//                     ₹{tx.amount.toLocaleString()}
//                   </span>
//                   <Badge variant={tx.status === 'completed' ? 'success' : 'warning'}>
//                     {tx.status}
//                   </Badge>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default PartnerPayouts;





import React, { useEffect, useState } from 'react';
import { DollarSign, Wallet, Calendar, TrendingUp, Banknote, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

interface PayoutData {
  totalEarned: number;
  pending: number;
  paidThisMonth: number;
  nextPayoutDate: string;
  bankDetails: {
    accountName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName: string;
  };
  transactions: {
    _id: string;
    amount: number;
    status: string;
    date: string;
    description: string;
  }[];
}

const PartnerPayouts: React.FC = () => {
  const [data, setData] = useState<PayoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankForm, setBankForm] = useState({
    accountName: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
    branchName: '',
  });

  useEffect(() => {
    fetchPayouts();
  }, []);

  const fetchPayouts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/partner/payouts');
      setData(res.data.data);
      setBankForm({
        accountName: res.data.data.bankDetails?.accountName || '',
        accountNumber: res.data.data.bankDetails?.accountNumber || '',
        ifscCode: res.data.data.bankDetails?.ifscCode || '',
        bankName: res.data.data.bankDetails?.bankName || '',
        branchName: res.data.data.bankDetails?.branchName || '',
      });
    } catch (err) {
      toast.error('Failed to fetch payout data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/partner/payouts/bank-details', bankForm);
      toast.success('Bank details updated successfully!');
      setShowBankModal(false);
      fetchPayouts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update bank details');
    }
  };

  if (loading) return <Loader size={48} />;
  if (!data) return (
    <div className="text-center py-12 text-gray-500">
      <Wallet size={48} className="mx-auto mb-4 opacity-30" />
      <p>No payout data available</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <DollarSign size={24} className="text-primary-600" />
          Payout Management
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Track your earnings and manage payout details
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Earned" 
          value={`₹${data.totalEarned.toLocaleString()}`} 
          icon={TrendingUp} 
          color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard 
          label="Pending Payout" 
          value={`₹${data.pending.toLocaleString()}`} 
          icon={Wallet} 
          color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
        />
        <StatCard 
          label="Paid This Month" 
          value={`₹${data.paidThisMonth.toLocaleString()}`} 
          icon={Calendar} 
          color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard 
          label="Next Payout" 
          value={data.nextPayoutDate ? new Date(data.nextPayoutDate).toLocaleDateString() : '—'} 
          icon={Banknote} 
          color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      {/* Bank Details */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Wallet size={18} className="text-primary-600" />
            Bank Details
          </h3>
          <button
            onClick={() => setShowBankModal(true)}
            className="btn-secondary text-sm inline-flex items-center gap-1"
          >
            <Edit2 size={14} /> Update
          </button>
        </div>
        {data.bankDetails?.accountNumber ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Account Name</p>
              <p className="font-medium">{data.bankDetails.accountName || '—'}</p>
            </div>
            <div>
              <p className="text-gray-500">Account Number</p>
              <p className="font-medium">{data.bankDetails.accountNumber || '—'}</p>
            </div>
            <div>
              <p className="text-gray-500">IFSC Code</p>
              <p className="font-medium">{data.bankDetails.ifscCode || '—'}</p>
            </div>
            <div>
              <p className="text-gray-500">Bank Name</p>
              <p className="font-medium">{data.bankDetails.bankName || '—'}</p>
            </div>
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No bank details added yet. Click "Update" to add your bank details.</p>
        )}
      </div>

      {/* Transaction History */}
      <div className="card">
        <h3 className="font-semibold mb-4">Transaction History</h3>
        {data.transactions?.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No transactions yet</p>
        ) : (
          <div className="space-y-3">
            {data.transactions?.map((tx) => (
              <div key={tx._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <p className="text-sm font-medium">{tx.description || 'Payout'}</p>
                  <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-semibold ${tx.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                    ₹{tx.amount.toLocaleString()}
                  </span>
                  <Badge variant={tx.status === 'completed' ? 'success' : 'warning'}>
                    {tx.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bank Details Modal */}
      <Modal
        isOpen={showBankModal}
        onClose={() => setShowBankModal(false)}
        title="Update Bank Details"
        size="md"
      >
        <form onSubmit={handleUpdateBankDetails} className="space-y-4">
          <div>
            <label className="label-field">Account Name</label>
            <input
              value={bankForm.accountName}
              onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
              className="input-field"
              placeholder="Enter account holder name"
            />
          </div>
          <div>
            <label className="label-field">Account Number</label>
            <input
              value={bankForm.accountNumber}
              onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
              className="input-field"
              placeholder="Enter account number"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">IFSC Code</label>
              <input
                value={bankForm.ifscCode}
                onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value })}
                className="input-field"
                placeholder="Enter IFSC code"
              />
            </div>
            <div>
              <label className="label-field">Bank Name</label>
              <input
                value={bankForm.bankName}
                onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                className="input-field"
                placeholder="Enter bank name"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Branch Name</label>
            <input
              value={bankForm.branchName}
              onChange={(e) => setBankForm({ ...bankForm, branchName: e.target.value })}
              className="input-field"
              placeholder="Enter branch name"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Save Bank Details
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default PartnerPayouts;