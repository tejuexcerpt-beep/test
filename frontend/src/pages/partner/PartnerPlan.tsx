// import React, { useEffect, useState } from 'react';
// import { Check, Crown, Star, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import Loader from '../../components/common/Loader';
// import Badge from '../../components/common/Badge';

// interface Plan {
//   _id: string;
//   plan: string;
//   maxCourses: number;
//   price: number;
//   startDate: string;
//   endDate: string;
//   status: string;
//   isTrial: boolean;
//   trialEndDate: string;
//   features: {
//     courseManagement: boolean;
//     studentManagement: boolean;
//     certificateGeneration: boolean;
//     emailCampaigns: boolean;
//     analytics: boolean;
//     support: boolean;
//     customBranding: boolean;
//     apiAccess: boolean;
//   };
// }

// const PLANS = [
//   {
//     id: 'trial',
//     name: 'Trial',
//     price: 0,
//     courses: 1,
//     features: ['1 Course', 'Student Management', 'Certificate Generation', 'Email Support'],
//     icon: Sparkles,
//     color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
//     badge: 'Free',
//   },
//   {
//     id: 'prime',
//     name: 'Prime',
//     price: 999,
//     courses: 2,
//     features: ['2 Courses', 'Student Management', 'Certificate Generation', 'Email Support', 'Lead Management'],
//     icon: Star,
//     color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
//     badge: 'Popular',
//   },
//   {
//     id: 'upgrade',
//     name: 'Upgrade',
//     price: 1999,
//     courses: 4,
//     features: ['4 Courses', 'Student Management', 'Certificate Generation', 'Email Campaigns', 'Lead Management', 'Priority Support'],
//     icon: Crown,
//     color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
//     badge: 'Best Value',
//   },
//   {
//     id: 'premium',
//     name: 'Premium',
//     price: 4999,
//     courses: 'Unlimited',
//     features: ['Unlimited Courses', 'Student Management', 'Certificate Generation', 'Email Campaigns', 'Analytics', 'Priority Support', 'Custom Branding', 'API Access'],
//     icon: Crown,
//     color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
//     badge: 'Enterprise',
//   },
// ];

// const PartnerPlan: React.FC = () => {
//   const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [upgrading, setUpgrading] = useState<string | null>(null);

//   useEffect(() => {
//     fetchPlan();
//   }, []);

//   const fetchPlan = async () => {
//     setLoading(true);
//     try {
//       const res = await api.get('/partner/plan');
//       setCurrentPlan(res.data.data);
//     } catch (err) {
//       toast.error('Failed to fetch plan details');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleUpgrade = async (planId: string) => {
//     if (planId === 'trial') return;
//     if (currentPlan?.plan === planId) {
//       toast.info('You are already on this plan');
//       return;
//     }

//     setUpgrading(planId);
//     try {
//       await api.post('/partner/plan/upgrade', { planType: planId });
//       toast.success(`Successfully upgraded to ${planId.charAt(0).toUpperCase() + planId.slice(1)} plan!`);
//       fetchPlan();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to upgrade plan');
//     } finally {
//       setUpgrading(null);
//     }
//   };

//   if (loading) return <Loader size={48} />;

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div>
//         <h1 className="text-2xl font-bold">Plan & Subscription</h1>
//         <p className="text-gray-500 dark:text-gray-400 text-sm">
//           Choose the right plan for your business needs
//         </p>
//       </div>

//       {/* Current Plan Status */}
//       {currentPlan && (
//         <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border border-primary-200 dark:border-primary-800">
//           <div className="flex items-center justify-between flex-wrap gap-3">
//             <div>
//               <p className="text-sm text-gray-500">Current Plan</p>
//               <h2 className="text-2xl font-bold capitalize">
//                 {currentPlan.isTrial ? 'Trial' : currentPlan.plan}
//               </h2>
//               <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
//                 <span>Max Courses: {currentPlan.maxCourses}</span>
//                 <span>•</span>
//                 <span>Status: <Badge variant={currentPlan.status === 'active' ? 'success' : 'warning'}>{currentPlan.status}</Badge></span>
//                 {currentPlan.isTrial && currentPlan.trialEndDate && (
//                   <>
//                     <span>•</span>
//                     <span>Trial ends: {new Date(currentPlan.trialEndDate).toLocaleDateString()}</span>
//                   </>
//                 )}
//               </div>
//             </div>
//             {currentPlan.isTrial && (
//               <div className="text-sm text-yellow-600 dark:text-yellow-400">
//                 ⚡ Your trial ends in {currentPlan.trialEndDate ? Math.ceil((new Date(currentPlan.trialEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 'soon'} days
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Plan Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         {PLANS.map((plan) => {
//           const Icon = plan.icon;
//           const isCurrentPlan = currentPlan?.plan === plan.id || (plan.id === 'trial' && currentPlan?.isTrial);
//           const isUpgrading = upgrading === plan.id;
//           const isDisabled = plan.id === 'trial' || isCurrentPlan;

//           return (
//             <div 
//               key={plan.id}
//               className={`card relative transition-all duration-200 ${
//                 isCurrentPlan ? 'ring-2 ring-primary-600 shadow-lg' : 'hover:shadow-md'
//               } ${isDisabled && !isCurrentPlan ? 'opacity-50' : ''}`}
//             >
//               {/* Badge */}
//               {plan.badge && (
//                 <span className={`absolute -top-2 -right-2 px-3 py-1 rounded-full text-xs font-medium ${
//                   plan.id === 'prime' ? 'bg-blue-500 text-white' :
//                   plan.id === 'upgrade' ? 'bg-purple-500 text-white' :
//                   plan.id === 'premium' ? 'bg-amber-500 text-white' :
//                   'bg-gray-500 text-white'
//                 }`}>
//                   {plan.badge}
//                 </span>
//               )}

//               {/* Plan Icon */}
//               <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${plan.color}`}>
//                 <Icon size={24} />
//               </div>

//               {/* Plan Name */}
//               <h3 className="text-xl font-bold mt-3">{plan.name}</h3>
              
//               {/* Price */}
//               <div className="mt-2">
//                 {plan.price === 0 ? (
//                   <span className="text-3xl font-bold">Free</span>
//                 ) : (
//                   <>
//                     <span className="text-3xl font-bold">₹{plan.price}</span>
//                     <span className="text-sm text-gray-500">/year</span>
//                   </>
//                 )}
//               </div>

//               {/* Courses */}
//               <p className="text-sm text-gray-500 mt-1">
//                 {typeof plan.courses === 'number' ? `${plan.courses} Courses` : plan.courses}
//               </p>

//               {/* Features */}
//               <ul className="mt-4 space-y-2">
//                 {plan.features.map((feature, index) => (
//                   <li key={index} className="flex items-center gap-2 text-sm">
//                     <Check size={16} className="text-green-500 flex-shrink-0" />
//                     <span className="text-gray-600 dark:text-gray-300">{feature}</span>
//                   </li>
//                 ))}
//               </ul>

//               {/* Actions */}
//               <div className="mt-6">
//                 {isCurrentPlan ? (
//                   <button className="w-full btn-primary opacity-70 cursor-default" disabled>
//                     Current Plan
//                   </button>
//                 ) : plan.id === 'trial' ? (
//                   <button className="w-full btn-secondary" disabled>
//                     Free Trial
//                   </button>
//                 ) : (
//                   <button 
//                     onClick={() => handleUpgrade(plan.id)}
//                     disabled={isUpgrading}
//                     className="w-full btn-primary flex items-center justify-center gap-2"
//                   >
//                     {isUpgrading ? (
//                       <>
//                         <Loader2 size={16} className="animate-spin" />
//                         Upgrading...
//                       </>
//                     ) : (
//                       <>
//                         Upgrade <ArrowRight size={16} />
//                       </>
//                     )}
//                   </button>
//                 )}
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* Features Comparison */}
//       <div className="card">
//         <h3 className="font-semibold mb-4">Feature Comparison</h3>
//         <div className="overflow-x-auto">
//           <table className="w-full text-sm">
//             <thead>
//               <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
//                 <th className="px-4 py-3 font-semibold">Feature</th>
//                 <th className="px-4 py-3 text-center font-semibold">Trial</th>
//                 <th className="px-4 py-3 text-center font-semibold">Prime</th>
//                 <th className="px-4 py-3 text-center font-semibold">Upgrade</th>
//                 <th className="px-4 py-3 text-center font-semibold">Premium</th>
//               </tr>
//             </thead>
//             <tbody>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Max Courses</td>
//                 <td className="px-4 py-3 text-center">1</td>
//                 <td className="px-4 py-3 text-center">2</td>
//                 <td className="px-4 py-3 text-center">4</td>
//                 <td className="px-4 py-3 text-center">Unlimited</td>
//               </tr>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Student Management</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Certificate Generation</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Lead Management</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Email Campaigns</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Analytics</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Priority Support</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//               <tr className="border-b border-gray-100 dark:border-gray-800">
//                 <td className="px-4 py-3">Custom Branding</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//               <tr>
//                 <td className="px-4 py-3">API Access</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-gray-400">✗</td>
//                 <td className="px-4 py-3 text-center text-green-500">✓</td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PartnerPlan;


















/////////////////

import React, { useEffect, useState } from 'react';
import { Check, Crown, Star, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface Plan {
  _id: string;
  plan: string;
  maxCourses: number;
  price: number;
  startDate: string;
  endDate: string;
  status: string;
  isTrial: boolean;
  trialEndDate: string;
  features: {
    courseManagement: boolean;
    studentManagement: boolean;
    certificateGeneration: boolean;
    emailCampaigns: boolean;
    analytics: boolean;
    support: boolean;
    customBranding: boolean;
    apiAccess: boolean;
  };
}

const PLANS = [
  {
    id: 'trial',
    name: 'Trial',
    price: 0,
    courses: 1,
    features: ['1 Course', 'Student Management', 'Certificate Generation', 'Email Support'],
    icon: Sparkles,
    color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    badge: 'Free',
  },
  {
    id: 'prime',
    name: 'Prime',
    price: 999,
    courses: 2,
    features: ['2 Courses', 'Student Management', 'Certificate Generation', 'Email Support', 'Lead Management'],
    icon: Star,
    color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    badge: 'Popular',
  },
  {
    id: 'upgrade',
    name: 'Upgrade',
    price: 1999,
    courses: 4,
    features: ['4 Courses', 'Student Management', 'Certificate Generation', 'Email Campaigns', 'Lead Management', 'Priority Support'],
    icon: Crown,
    color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    badge: 'Best Value',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 4999,
    courses: 'Unlimited',
    features: ['Unlimited Courses', 'Student Management', 'Certificate Generation', 'Email Campaigns', 'Analytics', 'Priority Support', 'Custom Branding', 'API Access'],
    icon: Crown,
    color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    badge: 'Enterprise',
  },
];

const PartnerPlan: React.FC = () => {
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    fetchPlan();
  }, []);

  const fetchPlan = async () => {
    setLoading(true);
    try {
      const res = await api.get('/partner/plan');
      setCurrentPlan(res.data.data);
    } catch (err) {
      toast.error('Failed to fetch plan details');
    } finally {
      setLoading(false);
    }
  };

  // Load Razorpay script
  const loadRazorpay = () => {
    return new Promise<boolean>((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleUpgrade = async (planId: string) => {
    if (planId === 'trial') return;
    if (currentPlan?.plan === planId) {
      toast.info('You are already on this plan');
      return;
    }

    setUpgrading(planId);
    setProcessingPayment(true);

    try {
      // 1. Create payment order
      const orderRes = await api.post('/partner/create-payment-order', { planType: planId });
      const { orderId, amount, currency, paymentId, keyId, planLabel } = orderRes.data.data;

      // 2. Load Razorpay
      const loaded = await loadRazorpay();
      if (!loaded) {
        toast.error('Payment gateway failed to load');
        setProcessingPayment(false);
        setUpgrading(null);
        return;
      }

      // 3. Open Razorpay checkout
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'SMaRT Simulator',
        description: `Partner ${planLabel} Plan Subscription`,
        order_id: orderId,
        prefill: {
          name: '',
          email: '',
        },
        theme: {
          color: '#6366f1',
        },
        handler: async (response: any) => {
          try {
            // 4. Verify payment and upgrade plan
            await api.post('/partner/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentId: paymentId,
              planType: planId,
            });
            
            toast.success(`🎉 ${planLabel} plan activated successfully!`);
            fetchPlan(); // Refresh plan details
          } catch (err: any) {
            toast.error(err.response?.data?.message || 'Payment verification failed');
          } finally {
            setProcessingPayment(false);
            setUpgrading(null);
          }
        },
        modal: {
          ondismiss: function() {
            setProcessingPayment(false);
            setUpgrading(null);
            toast.info('Payment cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to initiate payment');
      setProcessingPayment(false);
      setUpgrading(null);
    }
  };

  if (loading) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Plan & Subscription</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Choose the right plan for your business needs
        </p>
      </div>

      {/* Current Plan Status */}
      {currentPlan && (
        <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border border-primary-200 dark:border-primary-800">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm text-gray-500">Current Plan</p>
              <h2 className="text-2xl font-bold capitalize">
                {currentPlan.isTrial ? 'Trial' : currentPlan.plan}
              </h2>
              <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                <span>Max Courses: {currentPlan.maxCourses}</span>
                <span>•</span>
                <span>Status: <Badge variant={currentPlan.status === 'active' ? 'success' : 'warning'}>{currentPlan.status}</Badge></span>
                {currentPlan.isTrial && currentPlan.trialEndDate && (
                  <>
                    <span>•</span>
                    <span>Trial ends: {new Date(currentPlan.trialEndDate).toLocaleDateString()}</span>
                  </>
                )}
              </div>
            </div>
            {currentPlan.isTrial && (
              <div className="text-sm text-yellow-600 dark:text-yellow-400">
                ⚡ Your trial ends in {currentPlan.trialEndDate ? Math.ceil((new Date(currentPlan.trialEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 'soon'} days
              </div>
            )}
          </div>
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isCurrentPlan = currentPlan?.plan === plan.id || (plan.id === 'trial' && currentPlan?.isTrial);
          const isUpgrading = upgrading === plan.id;
          const isDisabled = plan.id === 'trial' || isCurrentPlan;

          return (
            <div 
              key={plan.id}
              className={`card relative transition-all duration-200 ${
                isCurrentPlan ? 'ring-2 ring-primary-600 shadow-lg' : 'hover:shadow-md'
              } ${isDisabled && !isCurrentPlan ? 'opacity-50' : ''}`}
            >
              {/* Badge */}
              {plan.badge && (
                <span className={`absolute -top-2 -right-2 px-3 py-1 rounded-full text-xs font-medium ${
                  plan.id === 'prime' ? 'bg-blue-500 text-white' :
                  plan.id === 'upgrade' ? 'bg-purple-500 text-white' :
                  plan.id === 'premium' ? 'bg-amber-500 text-white' :
                  'bg-gray-500 text-white'
                }`}>
                  {plan.badge}
                </span>
              )}

              {/* Plan Icon */}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${plan.color}`}>
                <Icon size={24} />
              </div>

              {/* Plan Name */}
              <h3 className="text-xl font-bold mt-3">{plan.name}</h3>
              
              {/* Price */}
              <div className="mt-2">
                {plan.price === 0 ? (
                  <span className="text-3xl font-bold">Free</span>
                ) : (
                  <>
                    <span className="text-3xl font-bold">₹{plan.price}</span>
                    <span className="text-sm text-gray-500">/year</span>
                  </>
                )}
              </div>

              {/* Courses */}
              <p className="text-sm text-gray-500 mt-1">
                {typeof plan.courses === 'number' ? `${plan.courses} Courses` : plan.courses}
              </p>

              {/* Features */}
              <ul className="mt-4 space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm">
                    <Check size={16} className="text-green-500 flex-shrink-0" />
                    <span className="text-gray-600 dark:text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Actions */}
              <div className="mt-6">
                {isCurrentPlan ? (
                  <button className="w-full btn-primary opacity-70 cursor-default" disabled>
                    Current Plan
                  </button>
                ) : plan.id === 'trial' ? (
                  <button className="w-full btn-secondary" disabled>
                    Free Trial
                  </button>
                ) : (
                  <button 
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={isUpgrading || processingPayment}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    {isUpgrading || processingPayment ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Upgrade <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison */}
      <div className="card">
        <h3 className="font-semibold mb-4">Feature Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                <th className="px-4 py-3 font-semibold">Feature</th>
                <th className="px-4 py-3 text-center font-semibold">Trial</th>
                <th className="px-4 py-3 text-center font-semibold">Prime</th>
                <th className="px-4 py-3 text-center font-semibold">Upgrade</th>
                <th className="px-4 py-3 text-center font-semibold">Premium</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Max Courses</td>
                <td className="px-4 py-3 text-center">1</td>
                <td className="px-4 py-3 text-center">2</td>
                <td className="px-4 py-3 text-center">4</td>
                <td className="px-4 py-3 text-center">Unlimited</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Student Management</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Certificate Generation</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Lead Management</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Email Campaigns</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Analytics</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Priority Support</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Custom Branding</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">API Access</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-gray-400">✗</td>
                <td className="px-4 py-3 text-center text-green-500">✓</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PartnerPlan;