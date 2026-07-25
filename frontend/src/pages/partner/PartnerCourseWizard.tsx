import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronRight, ChevronLeft, Save, Send, Upload, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';

const steps = [
  'Basic Info', 'Branding', 'Learning Objectives', 'Target Audience', 'Course Structure',
  'Scheduling', 'Pricing', 'Certificate', 'Gamification', 'SEO & Security', 'Preview',
];

interface Category { _id: string; name: string; }

// Gemini AI configuration
const ENV = (import.meta as any).env || {};
const GEMINI_API_KEY: string | undefined = ENV.VITE_GEMINI_API_KEY;
const GEMINI_MODEL: string = ENV.VITE_GEMINI_MODEL || 'gemini-2.5-flash-lite';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function callGeminiDirect(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error('VITE_GEMINI_API_KEY is not set');
  }

  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 700 },
    }),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json?.error?.message || 'Gemini API request failed.');
  }

  const text = json?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') || '';
  if (!text.trim()) throw new Error('Gemini returned an empty response.');
  return text.trim();
}

type AIField = 'short' | 'detailed' | 'seoTitle' | 'metaDescription';

function buildContextLines(params: {
  title: string;
  subtitle?: string;
  categoryName?: string;
  difficulty?: string;
  courseType?: string;
  tags?: string[];
  learningObjectives?: string[];
  shortDescription?: string;
  existingText?: string;
}) {
  const { title, subtitle, categoryName, difficulty, courseType, tags, learningObjectives, shortDescription, existingText } = params;
  return [
    `Course Title: ${title}`,
    subtitle ? `Subtitle: ${subtitle}` : null,
    categoryName ? `Category: ${categoryName}` : null,
    difficulty ? `Difficulty Level: ${difficulty}` : null,
    courseType ? `Course Type: ${courseType}` : null,
    tags && tags.length ? `Tags: ${tags.join(', ')}` : null,
    learningObjectives && learningObjectives.length ? `Learning Objectives: ${learningObjectives.join('; ')}` : null,
    shortDescription ? `Short Description: ${shortDescription}` : null,
    existingText ? `Existing draft to improve/expand on: "${existingText}"` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildAIPrompt(field: AIField, params: {
  title: string;
  subtitle?: string;
  categoryName?: string;
  difficulty?: string;
  courseType?: string;
  tags?: string[];
  learningObjectives?: string[];
  shortDescription?: string;
  existingText?: string;
}) {
  const contextLines = buildContextLines(params);
  const platformIntro = `You are an expert instructional copywriter for a semiconductor & VLSI engineering education platform (SMaRT Simulator).`;

  switch (field) {
    case 'short':
      return `${platformIntro}
Write a compelling SHORT COURSE DESCRIPTION (strictly 1-2 sentences, max 35 words) for a course catalog card.
It should be engaging, benefit-driven, and mention the core skill/technology. No markdown, no quotes, no headings — plain text only.

${contextLines}

Return ONLY the short description text.`;

    case 'detailed':
      return `${platformIntro}
Write a DETAILED COURSE DESCRIPTION (3-5 well-structured paragraphs, plain text, no markdown, no headings) for a course detail page.
Cover: what the course teaches, key tools/concepts covered, who it's for, and the outcome/career value learners get after completing it.

${contextLines}

Return ONLY the detailed description text.`;

    case 'seoTitle':
      return `${platformIntro}
Write an SEO-optimized PAGE TITLE for this course's landing page.
Rules: strictly under 60 characters, include the primary keyword/skill from the course title near the front, no clickbait, no quotes, no markdown, plain text only.

${contextLines}

Return ONLY the SEO title text, nothing else.`;

    case 'metaDescription':
      return `${platformIntro}
Write an SEO META DESCRIPTION for this course's landing page.
Rules: strictly between 140-160 characters, compelling and benefit-driven, include the primary skill/technology keyword naturally.

${contextLines}

Return ONLY the meta description text, nothing else.`;

    default:
      return contextLines;
  }
}

const emptyForm = {
  title: '', subtitle: '', shortDescription: '', description: '', category: '', subCategory: '',
  tags: [] as string[], difficulty: 'Beginner', courseType: 'self-paced', estimatedDuration: 0,
  passingCriteria: 70,
  thumbnail: '', banner: '',
  learningObjectives: [] as string[], skillsCovered: [] as string[], jobRoles: [] as string[],
  targetAudience: [] as string[],
  sections: [] as any[],
  startDate: '', endDate: '', enrollmentType: 'open',
  pricingType: 'free', price: 0, currency: 'INR', gstPercent: 18,
  certificateEnabled: true,
  xpPoints: 100, coinsReward: 10, leaderboardIncluded: true,
  seoTitle: '', metaDescription: '',
  drmProtection: false, downloadRestriction: false,
};

const PartnerCourseWizard: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<any>(emptyForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [objInput, setObjInput] = useState('');
  const [aiLoadingShort, setAiLoadingShort] = useState(false);
  const [aiLoadingDetailed, setAiLoadingDetailed] = useState(false);
  const [aiLoadingSeoTitle, setAiLoadingSeoTitle] = useState(false);
  const [aiLoadingMetaDesc, setAiLoadingMetaDesc] = useState(false);
  
  const [courseLimit, setCourseLimit] = useState({ canCreateMore: true, remaining: 1, maxCourses: 1, current: 0 });

  useEffect(() => {
    api.get('/categories?limit=50').then(res => setCategories(res.data.data)).catch(() => {});
    
    api.get('/partner/courses/check-limit')
      .then(res => setCourseLimit(res.data.data))
      .catch(() => {});
    
    if (isEdit) {
      api.get(`/courses/${id}`)
        .then(res => {
          const courseData = res.data.data;
          let categoryId = courseData.category;
          if (courseData.category && typeof courseData.category === 'object' && courseData.category._id) {
            categoryId = courseData.category._id;
          }
          
          setForm({
            ...emptyForm,
            ...courseData,
            category: categoryId,
          });
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const update = (field: string, value: any) => setForm((prev: any) => ({ ...prev, [field]: value }));

  const addToList = (field: string, value: string, setter: (v: string) => void) => {
    if (!value.trim()) return;
    update(field, [...(form[field] || []), value.trim()]);
    setter('');
  };

  const removeFromList = (field: string, idx: number) => {
    update(field, form[field].filter((_: any, i: number) => i !== idx));
  };

  const addSection = () => {
    update('sections', [...form.sections, { title: `Section ${form.sections.length + 1}`, modules: [], order: form.sections.length }]);
  };

  const addModule = (sectionIdx: number) => {
    const sections = [...form.sections];
    sections[sectionIdx].modules = sections[sectionIdx].modules || [];
    sections[sectionIdx].modules.push({ title: `Module ${sections[sectionIdx].modules.length + 1}`, lessons: [], type: 'mixed' });
    update('sections', sections);
  };

  const addLesson = (sectionIdx: number, moduleIdx: number) => {
    const sections = [...form.sections];
    const lessons = sections[sectionIdx].modules[moduleIdx].lessons || [];
    lessons.push({ title: `Lesson ${lessons.length + 1}`, type: 'video', theoryContent: {}, practicalContent: {} });
    sections[sectionIdx].modules[moduleIdx].lessons = lessons;
    update('sections', sections);
  };

  const generateAIContent = async (field: AIField) => {
    if (!form.title || !form.title.trim()) {
      toast.error('Enter a Course Title first so AI has context to work with.');
      return;
    }

    const loaderMap: Record<AIField, (v: boolean) => void> = {
      short: setAiLoadingShort,
      detailed: setAiLoadingDetailed,
      seoTitle: setAiLoadingSeoTitle,
      metaDescription: setAiLoadingMetaDesc,
    };
    const setLoadingFn = loaderMap[field];
    setLoadingFn(true);

    try {
      const categoryName = categories.find((c) => c._id === form.category)?.name;

      const existingTextMap: Record<AIField, string | undefined> = {
        short: form.shortDescription,
        detailed: form.description,
        seoTitle: form.seoTitle,
        metaDescription: form.metaDescription,
      };

      const prompt = buildAIPrompt(field, {
        title: form.title,
        subtitle: form.subtitle,
        categoryName,
        difficulty: form.difficulty,
        courseType: form.courseType,
        tags: form.tags,
        learningObjectives: form.learningObjectives,
        shortDescription: form.shortDescription,
        existingText: existingTextMap[field],
      });

      const generatedText = await callGeminiDirect(prompt);

      const fieldNameMap: Record<AIField, string> = {
        short: 'shortDescription',
        detailed: 'description',
        seoTitle: 'seoTitle',
        metaDescription: 'metaDescription',
      };
      update(fieldNameMap[field], generatedText);

      toast.success(`${field} generated!`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to generate AI content');
    } finally {
      setLoadingFn(false);
    }
  };

  const buildFormData = () => {
    const fd = new FormData();
    const skipFields = ['_id', '__v', 'createdAt', 'updatedAt', 'slug', 'courseCode', 'enrollmentCount', 'completionCount', 'rating', 'ratingCount', 'revenue', 'viewCount'];

    Object.keys(form).forEach((key) => {
      if (skipFields.includes(key)) return;
      const val = form[key];

      if (Array.isArray(val) || (typeof val === 'object' && val !== null)) {
        fd.append(key, JSON.stringify(val));
      } else if (val !== undefined && val !== null) {
        fd.append(key, val);
      }
    });

    if (thumbnailFile) fd.append('thumbnail', thumbnailFile);
    return fd;
  };

  const handleSave = async (status: 'draft' | 'review' | 'published') => {
    if (!isEdit && !courseLimit.canCreateMore) {
      toast.error(`You have reached your course limit (${courseLimit.maxCourses}). Please upgrade your plan.`);
      return;
    }

    setSaving(true);
    try {
      const fd = buildFormData();
      fd.set('status', status);
      
      if (isEdit) {
        await api.put(`/courses/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/courses', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      
      toast.success(`Course ${status === 'draft' ? 'saved as draft' : status === 'review' ? 'submitted for review' : 'published'}!`);
      navigate('/partner/courses');
    } catch (err: any) {
      console.error('Save error:', err);
      toast.error(err.response?.data?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader size={48} />;

  if (!isEdit && !courseLimit.canCreateMore) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Course Limit Reached</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">You cannot create more courses with your current plan</p>
        </div>
        <div className="card text-center py-12">
          <div className="w-16 h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-yellow-600" />
          </div>
          <h3 className="text-lg font-semibold mb-2">You've reached your course limit!</h3>
          <p className="text-gray-500 mb-4">
            You have created {courseLimit.current} out of {courseLimit.maxCourses} courses available in your plan.
          </p>
          <button
            onClick={() => navigate('/partner/plan')}
            className="btn-primary"
          >
            Upgrade Your Plan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{isEdit ? 'Edit Course' : 'Create New Course'}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Semiconductor course builder — step {step + 1} of {steps.length}
          {!isEdit && (
            <span className="ml-2 text-xs text-primary-600">
              ({courseLimit.current}/{courseLimit.maxCourses} courses used)
            </span>
          )}
        </p>
      </div>

      {/* Progress Stepper */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              i === step ? 'bg-primary-600 text-white' : i < step ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
            }`}
          >
            {i < step ? <Check size={14} /> : <span className="w-4 h-4 rounded-full bg-white/30 flex items-center justify-center text-[10px]">{i + 1}</span>}
            {s}
          </button>
        ))}
      </div>

      <div className="card">
        {/* ============================================
            STEP 0: Basic Info
            ============================================ */}
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="label-field">Course Title *</label>
              <input 
                value={form.title} 
                onChange={(e) => update('title', e.target.value)} 
                className="input-field" 
                placeholder="e.g. VLSI Design Fundamentals" 
              />
            </div>
            <div>
              <label className="label-field">Subtitle</label>
              <input 
                value={form.subtitle} 
                onChange={(e) => update('subtitle', e.target.value)} 
                className="input-field" 
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="label-field">Short Description</label>
                <button
                  type="button"
                  onClick={() => generateAIContent('short')}
                  disabled={aiLoadingShort}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50 mb-2"
                >
                  {aiLoadingShort ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {aiLoadingShort ? 'Generating...' : 'Generate with AI'}
                </button>
              </div>
              <textarea 
                value={form.shortDescription} 
                onChange={(e) => update('shortDescription', e.target.value)} 
                className="input-field" 
                rows={2} 
                placeholder="Enter manually or click 'Generate with AI' above" 
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="label-field">Detailed Description</label>
                <button
                  type="button"
                  onClick={() => generateAIContent('detailed')}
                  disabled={aiLoadingDetailed}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50 mb-2"
                >
                  {aiLoadingDetailed ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {aiLoadingDetailed ? 'Generating...' : 'Generate with AI'}
                </button>
              </div>
              <textarea 
                value={form.description} 
                onChange={(e) => update('description', e.target.value)} 
                className="input-field" 
                rows={5} 
                placeholder="Enter manually or click 'Generate with AI' above" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-field">Category</label>
                <select 
                  value={form.category} 
                  onChange={(e) => update('category', e.target.value)} 
                  className="input-field"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label-field">Difficulty Level</label>
                <select 
                  value={form.difficulty} 
                  onChange={(e) => update('difficulty', e.target.value)} 
                  className="input-field"
                >
                  {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-field">Course Type</label>
                <select 
                  value={form.courseType} 
                  onChange={(e) => update('courseType', e.target.value)} 
                  className="input-field"
                >
                  {['self-paced', 'instructor-led', 'blended', 'live'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="label-field">Estimated Duration (hours)</label>
                <input 
                  type="number" 
                  value={form.estimatedDuration} 
                  onChange={(e) => update('estimatedDuration', Number(e.target.value))} 
                  className="input-field" 
                />
              </div>
            </div>
            <div>
              <label className="label-field">Tags</label>
              <div className="flex gap-2 mb-2">
                <input 
                  value={tagInput} 
                  onChange={(e) => setTagInput(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addToList('tags', tagInput, setTagInput))} 
                  className="input-field" 
                  placeholder="Press Enter to add" 
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {form.tags.map((t: string, i: number) => (
                  <span 
                    key={i} 
                    onClick={() => removeFromList('tags', i)} 
                    className="badge bg-primary-100 dark:bg-primary-900/30 text-primary-600 cursor-pointer"
                  >
                    {t} ×
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================
            STEP 1: Branding
            ============================================ */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="label-field">Course Thumbnail</label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center">
                {form.thumbnail && (
                  <img 
                    src={form.thumbnail} 
                    className="w-40 h-24 object-cover mx-auto rounded mb-3" 
                    alt="Thumbnail" 
                  />
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)} 
                  className="text-sm" 
                />
                <p className="text-xs text-gray-500 mt-2">Recommended: 1280x720px, JPG/PNG</p>
              </div>
            </div>
            <div>
              <label className="label-field">Theme Color</label>
              <input 
                type="color" 
                value={form.themeColor || '#6366f1'} 
                onChange={(e) => update('themeColor', e.target.value)} 
                className="h-10 w-20 rounded border" 
              />
            </div>
          </div>
        )}

        {/* ============================================
            STEP 2: Learning Objectives
            ============================================ */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="label-field">Learning Objectives</label>
              <div className="flex gap-2 mb-2">
                <input 
                  value={objInput} 
                  onChange={(e) => setObjInput(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addToList('learningObjectives', objInput, setObjInput))} 
                  className="input-field" 
                  placeholder="e.g. Design and simulate CMOS logic gates" 
                />
              </div>
              <ul className="space-y-1">
                {form.learningObjectives.map((o: string, i: number) => (
                  <li 
                    key={i} 
                    onClick={() => removeFromList('learningObjectives', i)} 
                    className="text-sm flex items-center gap-2 cursor-pointer hover:line-through text-gray-700 dark:text-gray-300"
                  >
                    <Check size={14} className="text-green-500" /> {o}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ============================================
            STEP 3: Target Audience
            ============================================ */}
        {step === 3 && (
          <div>
            <label className="label-field">Target Audience</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {['student', 'employee', 'manager', 'hr', 'partner', 'customer', 'vendor', 'franchise', 'university', 'internal', 'public'].map((aud) => (
                <label key={aud} className="flex items-center gap-2 text-sm p-2 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={form.targetAudience.includes(aud)} 
                    onChange={(e) => {
                      if (e.target.checked) update('targetAudience', [...form.targetAudience, aud]);
                      else update('targetAudience', form.targetAudience.filter((a: string) => a !== aud));
                    }} 
                  />
                  {aud}
                </label>
              ))}
            </div>
          </div>
        )}

        {/* ============================================
            STEP 4: Course Structure
            ============================================ */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="label-field mb-0">Course Structure (Sections → Modules → Lessons)</label>
              <button onClick={addSection} className="btn-secondary text-xs">+ Add Section</button>
            </div>
            {form.sections.map((section: any, sIdx: number) => (
              <div key={sIdx} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                <input
                  value={section.title}
                  onChange={(e) => { const s = [...form.sections]; s[sIdx].title = e.target.value; update('sections', s); }}
                  className="input-field mb-2 font-medium"
                  placeholder="Section Title"
                />
                <button onClick={() => addModule(sIdx)} className="text-xs text-primary-600 mb-2">+ Add Module</button>
                {(section.modules || []).map((mod: any, mIdx: number) => (
                  <div key={mIdx} className="ml-4 mb-2 border-l-2 border-primary-200 dark:border-primary-800 pl-3">
                    <input
                      value={mod.title}
                      onChange={(e) => { const s = [...form.sections]; s[sIdx].modules[mIdx].title = e.target.value; update('sections', s); }}
                      className="input-field mb-1 text-sm"
                      placeholder="Module Title"
                    />
                    <button onClick={() => addLesson(sIdx, mIdx)} className="text-xs text-primary-500">+ Add Lesson</button>
                    {(mod.lessons || []).map((lesson: any, lIdx: number) => (
                      <div key={lIdx} className="ml-4 mt-1 flex items-center gap-2">
                        <input
                          value={lesson.title}
                          onChange={(e) => { const s = [...form.sections]; s[sIdx].modules[mIdx].lessons[lIdx].title = e.target.value; update('sections', s); }}
                          className="input-field text-xs py-1"
                          placeholder="Lesson Title"
                        />
                        <select
                          value={lesson.type}
                          onChange={(e) => { const s = [...form.sections]; s[sIdx].modules[mIdx].lessons[lIdx].type = e.target.value; update('sections', s); }}
                          className="input-field text-xs py-1 w-32"
                        >
                          {['video', 'pdf', 'html', 'lab', 'simulation', 'quiz', 'assignment'].map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
            {form.sections.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No sections yet. Click "Add Section" to begin building the curriculum.</p>
            )}
          </div>
        )}

        {/* ============================================
            STEP 5: Scheduling
            ============================================ */}
        {step === 5 && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Start Date</label>
              <input 
                type="date" 
                value={form.startDate?.slice(0, 10) || ''} 
                onChange={(e) => update('startDate', e.target.value)} 
                className="input-field" 
              />
            </div>
            <div>
              <label className="label-field">End Date</label>
              <input 
                type="date" 
                value={form.endDate?.slice(0, 10) || ''} 
                onChange={(e) => update('endDate', e.target.value)} 
                className="input-field" 
              />
            </div>
            <div>
              <label className="label-field">Enrollment Type</label>
              <select 
                value={form.enrollmentType} 
                onChange={(e) => update('enrollmentType', e.target.value)} 
                className="input-field"
              >
                {['open', 'invite', 'approval', 'auto', 'bulk'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* ============================================
            STEP 6: Pricing
            ============================================ */}
        {step === 6 && (
          <div className="space-y-4">
            <div className="flex gap-4">
              {['free', 'paid', 'subscription', 'lifetime'].map((p) => (
                <label key={p} className="flex items-center gap-2 text-sm">
                  <input 
                    type="radio" 
                    checked={form.pricingType === p} 
                    onChange={() => update('pricingType', p)} 
                  /> {p}
                </label>
              ))}
            </div>
            {form.pricingType !== 'free' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Price (₹)</label>
                  <input 
                    type="number" 
                    value={form.price} 
                    onChange={(e) => update('price', Number(e.target.value))} 
                    className="input-field" 
                  />
                </div>
                <div>
                  <label className="label-field">GST %</label>
                  <input 
                    type="number" 
                    value={form.gstPercent} 
                    onChange={(e) => update('gstPercent', Number(e.target.value))} 
                    className="input-field" 
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================
            STEP 7: Certificate
            ============================================ */}
        {step === 7 && (
          <div className="space-y-4">
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={form.certificateEnabled} 
                onChange={(e) => update('certificateEnabled', e.target.checked)} 
              />
              Enable Certificate on Completion
            </label>
            <p className="text-xs text-gray-500">
              Certificate will auto-generate with student name, course name, completion date, 
              QR verification code, and instructor signature using the default template.
            </p>
          </div>
        )}

        {/* ============================================
            STEP 8: Gamification
            ============================================ */}
        {step === 8 && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">XP Points on Completion</label>
              <input 
                type="number" 
                value={form.xpPoints} 
                onChange={(e) => update('xpPoints', Number(e.target.value))} 
                className="input-field" 
              />
            </div>
            <div>
              <label className="label-field">Coins Reward</label>
              <input 
                type="number" 
                value={form.coinsReward} 
                onChange={(e) => update('coinsReward', Number(e.target.value))} 
                className="input-field" 
              />
            </div>
            <label className="flex items-center gap-2 col-span-2">
              <input 
                type="checkbox" 
                checked={form.leaderboardIncluded} 
                onChange={(e) => update('leaderboardIncluded', e.target.checked)} 
              />
              Include in Leaderboard
            </label>
          </div>
        )}

        {/* ============================================
            STEP 9: SEO & Security
            ============================================ */}
        {step === 9 && (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label className="label-field">SEO Title</label>
                <button
                  type="button"
                  onClick={() => generateAIContent('seoTitle')}
                  disabled={aiLoadingSeoTitle}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50 mb-2"
                >
                  {aiLoadingSeoTitle ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {aiLoadingSeoTitle ? 'Generating...' : 'Generate with AI'}
                </button>
              </div>
              <input
                value={form.seoTitle}
                onChange={(e) => update('seoTitle', e.target.value)}
                className="input-field"
                placeholder="Enter manually or click 'Generate with AI' above"
                maxLength={70}
              />
              <p className="text-xs text-gray-400 mt-1">{form.seoTitle?.length || 0}/60 characters recommended</p>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="label-field">Meta Description</label>
                <button
                  type="button"
                  onClick={() => generateAIContent('metaDescription')}
                  disabled={aiLoadingMetaDesc}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50 mb-2"
                >
                  {aiLoadingMetaDesc ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {aiLoadingMetaDesc ? 'Generating...' : 'Generate with AI'}
                </button>
              </div>
              <textarea
                value={form.metaDescription}
                onChange={(e) => update('metaDescription', e.target.value)}
                className="input-field"
                rows={2}
                placeholder="Enter manually or click 'Generate with AI' above"
                maxLength={200}
              />
              <p className="text-xs text-gray-400 mt-1">{form.metaDescription?.length || 0}/160 characters recommended</p>
            </div>
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={form.drmProtection} 
                onChange={(e) => update('drmProtection', e.target.checked)} 
              /> 
              DRM Protection
            </label>
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={form.downloadRestriction} 
                onChange={(e) => update('downloadRestriction', e.target.checked)} 
              /> 
              Restrict Downloads
            </label>
          </div>
        )}

        {/* ============================================
            STEP 10: Preview
            ============================================ */}
        {step === 10 && (
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">{form.title || 'Untitled Course'}</h3>
            <p className="text-sm text-gray-500">{form.shortDescription}</p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Difficulty:</span> {form.difficulty}</div>
              <div><span className="text-gray-500">Type:</span> {form.courseType}</div>
              <div><span className="text-gray-500">Pricing:</span> {form.pricingType === 'free' ? 'Free' : `₹${form.price}`}</div>
              <div><span className="text-gray-500">Sections:</span> {form.sections.length}</div>
            </div>
            <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={() => handleSave('draft')} 
                disabled={saving} 
                className="btn-secondary inline-flex items-center gap-2"
              >
                <Save size={16} /> Save Draft
              </button>
              <button 
                onClick={() => handleSave('review')} 
                disabled={saving} 
                className="btn-secondary inline-flex items-center gap-2"
              >
                <Send size={16} /> Submit for Review
              </button>
              <button 
                onClick={() => handleSave('published')} 
                disabled={saving} 
                className="btn-primary inline-flex items-center gap-2"
              >
                <Upload size={16} /> Publish Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      {step < 10 && (
        <div className="flex justify-between">
          <button 
            onClick={() => setStep(Math.max(0, step - 1))} 
            disabled={step === 0} 
            className="btn-secondary inline-flex items-center gap-2 disabled:opacity-40"
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <button 
            onClick={() => setStep(Math.min(steps.length - 1, step + 1))} 
            className="btn-primary inline-flex items-center gap-2"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default PartnerCourseWizard;