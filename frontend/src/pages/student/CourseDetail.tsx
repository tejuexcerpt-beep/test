import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, BarChart2, BookOpen, Award, Star, PlayCircle, ChevronDown, ChevronRight, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

declare global { interface Window { Razorpay: any; } }

const CourseDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));

  useEffect(() => {
    api.get(`/courses/${id}`).then(res => setData(res.data.data)).finally(() => setLoading(false));
  }, [id]);

  const loadRazorpay = () => new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const orderRes = await api.post('/payments/create-order', { courseId: id, couponCode: coupon || undefined });
      const { orderId, amount, currency, paymentId, keyId, isFree } = orderRes.data.data;

      if (isFree) {
        toast.success('Enrolled successfully!');
        navigate(`/student/learn/${id}`);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Payment gateway failed to load'); return; }

      const options = {
        key: keyId,
        amount,
        currency,
        name: 'SMaRT Simulator',
        description: data.title,
        order_id: orderId,
        handler: async (response: any) => {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentId,
            });
            toast.success('Payment successful! Starting course...');
            navigate(`/student/learn/${id}`);
          } catch { toast.error('Payment verification failed'); }
        },
        prefill: { name: '', email: '' },
        theme: { color: '#6366f1' },
      };
      new window.Razorpay(options).open();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <Loader size={48} />;
  if (!data) return <p className="text-gray-500">Course not found.</p>;

  const isEnrolled = data.enrollment?.status === 'active' || data.enrollment?.status === 'completed';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card bg-gradient-to-br from-primary-600 to-secondary-600 text-white p-6 rounded-xl">
        <Badge variant="info" >{data.difficulty}</Badge>
        <h1 className="text-2xl font-bold mt-2 mb-2">{data.title}</h1>
        <p className="text-primary-100 text-sm mb-4">{data.shortDescription}</p>
        <div className="flex flex-wrap gap-4 text-sm text-primary-100">
          <span className="flex items-center gap-1"><Clock size={14}/> {data.estimatedDuration}h</span>
          <span className="flex items-center gap-1"><BookOpen size={14}/> {data.totalLessons || 0} lessons</span>
          <span className="flex items-center gap-1"><Star size={14} fill="currentColor"/> {data.rating?.toFixed(1) || 'New'} ({data.ratingCount} reviews)</span>
          <span className="flex items-center gap-1"><BarChart2 size={14}/> {data.enrollmentCount} enrolled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Learning Objectives */}
          {data.learningObjectives?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3">What You'll Learn</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {data.learningObjectives.map((obj: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-green-500 mt-0.5">✓</span> {obj}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Course Curriculum */}
          <div className="card">
            <h3 className="font-semibold mb-4">Course Curriculum</h3>
            <div className="space-y-2">
              {data.sections?.map((section: any, sIdx: number) => (
                <div key={sIdx} className="border border-gray-100 dark:border-gray-800 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setExpandedSections(prev => {
                      const next = new Set(prev);
                      next.has(sIdx) ? next.delete(sIdx) : next.add(sIdx);
                      return next;
                    })}
                    className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 text-left font-medium text-sm"
                  >
                    <span>{section.title}</span>
                    {expandedSections.has(sIdx) ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}
                  </button>
                  {expandedSections.has(sIdx) && section.modules?.map((mod: any, mIdx: number) => (
                    <div key={mIdx} className="px-4 py-2 border-t border-gray-100 dark:border-gray-800">
                      <p className="text-xs font-medium text-gray-500 mb-1">{mod.title}</p>
                      {mod.lessons?.map((lesson: any, lIdx: number) => (
                        <div key={lIdx} className="flex items-center gap-2 py-1 text-sm">
                          {lesson.isFree || isEnrolled ? <PlayCircle size={14} className="text-primary-600"/> : <Lock size={14} className="text-gray-400"/>}
                          <span className={!lesson.isFree && !isEnrolled ? 'text-gray-400' : ''}>{lesson.title}</span>
                          <span className="text-xs text-gray-400 ml-auto">{lesson.type}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          {data.reviews?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-4">Student Reviews</h3>
              <div className="space-y-4">
                {data.reviews.map((r: any) => (
                  <div key={r._id} className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center font-semibold text-primary-600 text-sm flex-shrink-0">
                      {r.userId?.firstName?.[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{r.userId?.firstName} {r.userId?.lastName}</p>
                        <span className="text-yellow-500 text-xs">{'★'.repeat(r.rating)}</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{r.review}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Enroll */}
        <div className="lg:col-span-1">
          <div className="card sticky top-24">
            {data.thumbnail && <img src={data.thumbnail} className="rounded-lg w-full aspect-video object-cover mb-4" />}
            <div className="text-3xl font-bold mb-4">
              {data.pricingType === 'free' ? 'Free' : `₹${data.price}`}
            </div>

            {isEnrolled ? (
              <a href={`/student/learn/${id}`} className="btn-primary w-full text-center block">Continue Learning</a>
            ) : (
              <>
                <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code (optional)" className="input-field mb-3" />
                <button onClick={handleEnroll} disabled={enrolling} className="btn-primary w-full">
                  {enrolling ? 'Processing...' : data.pricingType === 'free' ? 'Enroll for Free' : 'Enroll Now'}
                </button>
              </>
            )}

            <div className="mt-4 space-y-2 text-sm text-gray-500">
              {data.certificateEnabled && <div className="flex items-center gap-2"><Award size={14} className="text-primary-600"/> Certificate on completion</div>}
              <div className="flex items-center gap-2"><BookOpen size={14} className="text-primary-600"/> {data.totalLessons || 0} lessons</div>
              <div className="flex items-center gap-2"><Clock size={14} className="text-primary-600"/> {data.estimatedDuration}h estimated</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CourseDetail;
