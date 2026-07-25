// import React, { useEffect, useState, useRef } from 'react';
// import { useParams } from 'react-router-dom';
// import { ChevronRight, ChevronDown, CheckCircle, BookOpen, FlaskConical } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import Loader from '../../components/common/Loader';

// const CoursePlayer: React.FC = () => {
//   const { id: courseId } = useParams();
//   const [course, setCourse] = useState<any>(null);
//   const [currentLesson, setCurrentLesson] = useState<any>(null);
//   const [lessonPath, setLessonPath] = useState<{ sIdx: number; mIdx: number; lIdx: number } | null>(null);
//   const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
//   const [activeTab, setActiveTab] = useState<'theory' | 'practical'>('theory');
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));
//   const progressTimer = useRef<number | null>(null);

//   useEffect(() => {
//     api.get(`/courses/${courseId}`).then(res => {
//       setCourse(res.data.data);
//       const s = res.data.data.sections?.[0];
//       const m = s?.modules?.[0];
//       const l = m?.lessons?.[0];
//       if (l) { setCurrentLesson(l); setLessonPath({ sIdx: 0, mIdx: 0, lIdx: 0 }); }
//     });
//     api.get(`/courses/${courseId}/progress`).then(res => {
//       const completed = new Set<string>(res.data.data.progressRecords?.filter((p: any) => p.completed).map((p: any) => p.lessonId));
//       setCompletedLessons(completed);
//     }).catch(() => {});
//   }, [courseId]);

//   const selectLesson = (lesson: any, sIdx: number, mIdx: number, lIdx: number) => {
//     setCurrentLesson(lesson);
//     setLessonPath({ sIdx, mIdx, lIdx });
//     setActiveTab('theory');
//   };

//   const markComplete = async () => {
//     if (!currentLesson || !lessonPath) return;
//     try {
//       await api.put(`/courses/${courseId}/lessons/${currentLesson._id || `${lessonPath.sIdx}-${lessonPath.mIdx}-${lessonPath.lIdx}`}/progress`, { completed: true, timeSpent: 10 });
//       setCompletedLessons(prev => new Set(prev).add(currentLesson._id || `${lessonPath.sIdx}-${lessonPath.mIdx}-${lessonPath.lIdx}`));
//       toast.success('Lesson completed! +10 XP');
//       goToNext();
//     } catch { toast.error('Failed to mark complete'); }
//   };

//   const goToNext = () => {
//     if (!course || !lessonPath) return;
//     const { sIdx, mIdx, lIdx } = lessonPath;
//     const section = course.sections[sIdx];
//     const module = section?.modules[mIdx];
//     if (module?.lessons[lIdx + 1]) { selectLesson(module.lessons[lIdx + 1], sIdx, mIdx, lIdx + 1); return; }
//     if (section?.modules[mIdx + 1]?.lessons[0]) { selectLesson(section.modules[mIdx + 1].lessons[0], sIdx, mIdx + 1, 0); return; }
//     if (course.sections[sIdx + 1]?.modules[0]?.lessons[0]) { selectLesson(course.sections[sIdx + 1].modules[0].lessons[0], sIdx + 1, 0, 0); }
//   };

//   if (!course) return <Loader size={48} />;

//   return (
//     <div className="flex h-[calc(100vh-64px)] -m-4 lg:-m-6 overflow-hidden">
//       {/* Sidebar */}
//       <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-200 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto flex-shrink-0`}>
//         <div className="p-4 border-b border-gray-200 dark:border-gray-800">
//           <h3 className="font-semibold text-sm truncate">{course.title}</h3>
//         </div>
//         {course.sections?.map((section: any, sIdx: number) => (
//           <div key={sIdx}>
//             <button
//               onClick={() => setExpandedSections(prev => { const n = new Set(prev); n.has(sIdx) ? n.delete(sIdx) : n.add(sIdx); return n; })}
//               className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-50 dark:hover:bg-gray-800"
//             >
//               {section.title} {expandedSections.has(sIdx) ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}
//             </button>
//             {expandedSections.has(sIdx) && section.modules?.map((mod: any, mIdx: number) => (
//               <div key={mIdx}>
//                 <p className="px-4 py-1 text-xs font-medium text-gray-400">{mod.title}</p>
//                 {mod.lessons?.map((lesson: any, lIdx: number) => {
//                   const lessonId = lesson._id || `${sIdx}-${mIdx}-${lIdx}`;
//                   const isActive = lessonPath?.sIdx === sIdx && lessonPath?.mIdx === mIdx && lessonPath?.lIdx === lIdx;
//                   const isDone = completedLessons.has(lessonId);
//                   return (
//                     <button
//                       key={lIdx}
//                       onClick={() => selectLesson(lesson, sIdx, mIdx, lIdx)}
//                       className={`w-full flex items-center gap-2 px-4 py-2 text-sm text-left transition-colors ${isActive ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}
//                     >
//                       {isDone ? <CheckCircle size={14} className="text-green-500 flex-shrink-0"/> : <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-300 flex-shrink-0"/>}
//                       <span className="truncate">{lesson.title}</span>
//                     </button>
//                   );
//                 })}
//               </div>
//             ))}
//           </div>
//         ))}
//       </div>

//       {/* Content */}
//       <div className="flex-1 flex flex-col overflow-hidden">
//         <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
//           <button onClick={() => setSidebarOpen(!sidebarOpen)} className="btn-secondary text-xs px-2 py-1">
//             {sidebarOpen ? '◀ Hide' : '▶ Show'}
//           </button>
//           <h2 className="font-semibold text-sm flex-1 truncate">{currentLesson?.title}</h2>
//           <div className="flex gap-1">
//             <button onClick={() => setActiveTab('theory')} className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1 ${activeTab === 'theory' ? 'bg-primary-600 text-white' : 'btn-secondary'}`}>
//               <BookOpen size={13}/> Theory
//             </button>
//             <button onClick={() => setActiveTab('practical')} className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1 ${activeTab === 'practical' ? 'bg-secondary-600 text-white' : 'btn-secondary'}`}>
//               <FlaskConical size={13}/> Practical
//             </button>
//           </div>
//         </div>

//         <div className="flex-1 overflow-y-auto p-6">
//           {currentLesson ? (
//             activeTab === 'theory' ? (
//               <div className="max-w-4xl mx-auto">
//                 {currentLesson.theoryContent?.videoUrl && (
//                   <video controls className="w-full rounded-xl mb-4 max-h-96" src={currentLesson.theoryContent.videoUrl} />
//                 )}
//                 {currentLesson.theoryContent?.htmlContent && (
//                   <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: currentLesson.theoryContent.htmlContent }} />
//                 )}
//                 {currentLesson.theoryContent?.pdfUrl && (
//                   <iframe src={currentLesson.theoryContent.pdfUrl} className="w-full h-96 rounded-lg border border-gray-200 dark:border-gray-700" />
//                 )}
//                 {!currentLesson.theoryContent?.videoUrl && !currentLesson.theoryContent?.htmlContent && !currentLesson.theoryContent?.pdfUrl && (
//                   <div className="text-center py-16 text-gray-400">
//                     <BookOpen size={48} className="mx-auto mb-4 opacity-30"/>
//                     <p>Theory content for this lesson will appear here.</p>
//                     <p className="text-sm mt-1">Content uploaded by instructor.</p>
//                   </div>
//                 )}
//               </div>
//             ) : (
//               <div className="max-w-4xl mx-auto">
//                 {currentLesson.practicalContent?.instructions && (
//                   <div className="card mb-4">
//                     <h3 className="font-semibold mb-2">Lab Instructions</h3>
//                     <p className="text-sm text-gray-600 dark:text-gray-400">{currentLesson.practicalContent.instructions}</p>
//                   </div>
//                 )}
//                 {currentLesson.practicalContent?.simUrl ? (
//                   <iframe src={currentLesson.practicalContent.simUrl} className="w-full h-96 rounded-xl border border-gray-200 dark:border-gray-700"/>
//                 ) : (
//                   <div className="text-center py-16 text-gray-400">
//                     <FlaskConical size={48} className="mx-auto mb-4 opacity-30"/>
//                     <p>Simulation lab for this lesson.</p>
//                     <p className="text-sm mt-1">Use the Circuit Simulator for hands-on practice.</p>
//                     <a href="/student/simulator" target="_blank" className="btn-primary inline-block mt-4">Open Circuit Simulator</a>
//                   </div>
//                 )}
//               </div>
//             )
//           ) : (
//             <div className="text-center py-16 text-gray-400">Select a lesson to begin.</div>
//           )}
//         </div>

//         {currentLesson && (
//           <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
//             <button onClick={goToNext} className="btn-secondary text-sm">Next Lesson →</button>
//             <button onClick={markComplete} className="btn-primary text-sm flex items-center gap-2">
//               <CheckCircle size={16}/> Mark Complete
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };
// export default CoursePlayer;
















///Arvind bro


import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronRight, ChevronDown, CheckCircle, BookOpen, FlaskConical } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';

const CoursePlayer: React.FC = () => {
  const { id: courseId } = useParams();
  const [course, setCourse] = useState<any>(null);
  const [currentLesson, setCurrentLesson] = useState<any>(null);
  const [lessonPath, setLessonPath] = useState<{ sIdx: number; mIdx: number; lIdx: number } | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'theory' | 'practical'>('theory');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));
  const progressTimer = useRef<number | null>(null);

  useEffect(() => {
    api.get(`/courses/${courseId}`).then(res => {
      setCourse(res.data.data);
      const s = res.data.data.sections?.[0];
      const m = s?.modules?.[0];
      const l = m?.lessons?.[0];
      if (l) { setCurrentLesson(l); setLessonPath({ sIdx: 0, mIdx: 0, lIdx: 0 }); }
    });
    api.get(`/courses/${courseId}/progress`).then(res => {
      const completed = new Set<string>(res.data.data.progressRecords?.filter((p: any) => p.completed).map((p: any) => p.lessonId));
      setCompletedLessons(completed);
    }).catch(() => { });
  }, [courseId]);

  const selectLesson = (lesson: any, sIdx: number, mIdx: number, lIdx: number) => {
    setCurrentLesson(lesson);
    setLessonPath({ sIdx, mIdx, lIdx });
    setActiveTab('theory');
  };

  const markComplete = async () => {
    if (!currentLesson || !lessonPath) return;
    try {
      await api.put(`/courses/${courseId}/lessons/${currentLesson._id || `${lessonPath.sIdx}-${lessonPath.mIdx}-${lessonPath.lIdx}`}/progress`, { completed: true, timeSpent: 10 });
      setCompletedLessons(prev => new Set(prev).add(currentLesson._id || `${lessonPath.sIdx}-${lessonPath.mIdx}-${lessonPath.lIdx}`));
      toast.success('Lesson completed! +10 XP');
      goToNext();
    } catch { toast.error('Failed to mark complete'); }
  };

  const goToNext = () => {
    if (!course || !lessonPath) return;
    const { sIdx, mIdx, lIdx } = lessonPath;
    const section = course.sections[sIdx];
    const module = section?.modules[mIdx];
    if (module?.lessons[lIdx + 1]) { selectLesson(module.lessons[lIdx + 1], sIdx, mIdx, lIdx + 1); return; }
    if (section?.modules[mIdx + 1]?.lessons[0]) { selectLesson(section.modules[mIdx + 1].lessons[0], sIdx, mIdx + 1, 0); return; }
    if (course.sections[sIdx + 1]?.modules[0]?.lessons[0]) { selectLesson(course.sections[sIdx + 1].modules[0].lessons[0], sIdx + 1, 0, 0); }
  };

  if (!course) return <Loader size={48} />;

  return (
    <div className="flex h-[calc(100vh-64px)] -m-4 lg:-m-6 overflow-hidden">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-200 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto flex-shrink-0`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold text-sm truncate">{course.title}</h3>
        </div>
        {course.sections?.map((section: any, sIdx: number) => (
          <div key={sIdx}>
            <button
              onClick={() => setExpandedSections(prev => { const n = new Set(prev); n.has(sIdx) ? n.delete(sIdx) : n.add(sIdx); return n; })}
              className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {section.title} {expandedSections.has(sIdx) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            {expandedSections.has(sIdx) && section.modules?.map((mod: any, mIdx: number) => (
              <div key={mIdx}>
                <p className="px-4 py-1 text-xs font-medium text-gray-400">{mod.title}</p>
                {mod.lessons?.map((lesson: any, lIdx: number) => {
                  const lessonId = lesson._id || `${sIdx}-${mIdx}-${lIdx}`;
                  const isActive = lessonPath?.sIdx === sIdx && lessonPath?.mIdx === mIdx && lessonPath?.lIdx === lIdx;
                  const isDone = completedLessons.has(lessonId);
                  return (
                    <button
                      key={lIdx}
                      onClick={() => selectLesson(lesson, sIdx, mIdx, lIdx)}
                      className={`w-full flex items-center gap-2 px-4 py-2 text-sm text-left transition-colors ${isActive ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                    >
                      {isDone ? <CheckCircle size={14} className="text-green-500 flex-shrink-0" /> : <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-300 flex-shrink-0" />}
                      <span className="truncate">{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="btn-secondary text-xs px-2 py-1">
            {sidebarOpen ? '◀ Hide' : '▶ Show'}
          </button>
          <h2 className="font-semibold text-sm flex-1 truncate">{currentLesson?.title}</h2>
          <div className="flex gap-1">
            <button onClick={() => setActiveTab('theory')} className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1 ${activeTab === 'theory' ? 'bg-primary-600 text-white' : 'btn-secondary'}`}>
              <BookOpen size={13} /> Theory
            </button>
            <button onClick={() => setActiveTab('practical')} className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1 ${activeTab === 'practical' ? 'bg-secondary-600 text-white' : 'btn-secondary'}`}>
              <FlaskConical size={13} /> Practical
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {currentLesson ? (
            activeTab === 'theory' ? (
              <div className="max-w-4xl mx-auto">
                {currentLesson.theoryContent?.videoUrl && (
                  <video controls className="w-full rounded-xl mb-4 max-h-96" src={currentLesson.theoryContent.videoUrl} />
                )}
                {currentLesson.theoryContent?.htmlContent && (
                  <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: currentLesson.theoryContent.htmlContent }} />
                )}
                {currentLesson.theoryContent?.pdfUrl && (
                  <iframe src={currentLesson.theoryContent.pdfUrl} className="w-full h-96 rounded-lg border border-gray-200 dark:border-gray-700" />
                )}
                {!currentLesson.theoryContent?.videoUrl && !currentLesson.theoryContent?.htmlContent && !currentLesson.theoryContent?.pdfUrl && (
                  <div className="text-center py-16 text-gray-400">
                    <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
                    <p>Theory content for this lesson will appear here.</p>
                    <p className="text-sm mt-1">Content uploaded by instructor.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full max-w-none">
                {currentLesson.practicalContent?.practicalUrl ? (
                  <iframe
                    src={currentLesson.practicalContent.practicalUrl}
                    title="Practical Course"
                    className="w-full h-[calc(100vh-220px)] rounded-xl border border-gray-200 dark:border-gray-700"
                    allowFullScreen
                  />
                ) : (
                  <div className="text-center py-16 text-gray-400">
                    <FlaskConical size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No practical course has been assigned.</p>
                    <p className="text-sm mt-1">
                      Please contact your instructor.
                    </p>
                  </div>
                )}
                {currentLesson.practicalContent?.simUrl ? (
                  <iframe src={currentLesson.practicalContent.practicalUrl} className="w-full h-96 rounded-xl border border-gray-200 dark:border-gray-700" />
                ) : (
                  <div className="text-center py-16 text-gray-400">
                    <FlaskConical size={48} className="mx-auto mb-4 opacity-30" />
                    <p>Simulation lab for this lesson.</p>
                    <p className="text-sm mt-1">Use the Circuit Simulator for hands-on practice.</p>
                    <a href="/student/simulator" target="_blank" className="btn-primary inline-block mt-4">Open Circuit Simulator</a>
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="text-center py-16 text-gray-400">Select a lesson to begin.</div>
          )}
        </div>

        {currentLesson && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <button onClick={goToNext} className="btn-secondary text-sm">Next Lesson →</button>
            <button onClick={markComplete} className="btn-primary text-sm flex items-center gap-2">
              <CheckCircle size={16} /> Mark Complete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
export default CoursePlayer;
