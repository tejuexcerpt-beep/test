// import React, { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { Cpu, BookOpen, Award, Users, ArrowRight, Zap, CircuitBoard, Sun, Moon } from 'lucide-react';
// import { useDispatch, useSelector } from 'react-redux';
// import { RootState } from '../store';
// import { toggleTheme } from '../store/slices/themeSlice';
// import api from '../api/axios';

// interface CourseCard { _id: string; title: string; thumbnail?: string; price: number; pricingType: string; rating: number; difficulty: string; }

// const LandingPage: React.FC = () => {
//   const dispatch = useDispatch();
//   const themeMode = useSelector((state: RootState) => state.theme.mode);
//   const [courses, setCourses] = useState<CourseCard[]>([]);

//   useEffect(() => {
//     api.get('/courses?limit=6&isFeatured=true').then(res => setCourses(res.data.data)).catch(() => {});
//   }, []);

//   return (
//     <div className="min-h-screen bg-white dark:bg-gray-950">
//       <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
//         <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center text-white"><Cpu size={20} /></div>
//             <span className="font-bold text-lg">SMaRT Simulator</span>
//           </div>
//           <div className="flex items-center gap-3">
//             <button onClick={() => dispatch(toggleTheme())} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
//               {themeMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
//             </button>
//             <Link to="/login" className="btn-secondary text-sm">Sign In</Link>
//             <Link to="/register" className="btn-primary text-sm">Get Started</Link>
//           </div>
//         </div>
//       </header>

//       <section className="max-w-7xl mx-auto px-4 py-20 text-center">
//         <div className="inline-flex items-center gap-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-medium px-3 py-1 rounded-full mb-6">
//           <Zap size={12} /> Master VLSI, PCB, FPGA & More
//         </div>
//         <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
//           Learn Semiconductor <br /><span className="text-primary-600">Design & Simulation</span>
//         </h1>
//         <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-8 text-lg">
//           The complete LMS for chip design education — theory, hands-on simulation labs, and industry-recognized certification, all in one platform.
//         </p>
//         <div className="flex items-center justify-center gap-4">
//           <Link to="/register" className="btn-primary px-6 py-3 inline-flex items-center gap-2">
//             Start Learning <ArrowRight size={18} />
//           </Link>
//           <Link to="/login" className="btn-secondary px-6 py-3">Browse Courses</Link>
//         </div>
//       </section>

//       <section className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
//         {[
//           { icon: BookOpen, title: 'Theory + Practical', desc: 'Every module pairs concept explanations with hands-on lab simulations.' },
//           { icon: CircuitBoard, title: 'Built-in Simulators', desc: 'SPICE, FPGA, and logic circuit simulators directly in your browser.' },
//           { icon: Award, title: 'Verified Certificates', desc: 'Blockchain-backed, QR-verified certificates recognized industry-wide.' },
//         ].map((f, i) => (
//           <div key={i} className="card text-center">
//             <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 mb-4">
//               <f.icon size={22} />
//             </div>
//             <h3 className="font-semibold mb-2">{f.title}</h3>
//             <p className="text-sm text-gray-500 dark:text-gray-400">{f.desc}</p>
//           </div>
//         ))}
//       </section>

//       {courses.length > 0 && (
//         <section className="max-w-7xl mx-auto px-4 py-12">
//           <h2 className="text-2xl font-bold mb-6">Featured Courses</h2>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//             {courses.map((c) => (
//               <Link key={c._id} to="/login" className="card hover:shadow-md transition-shadow group">
//                 <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg mb-3 overflow-hidden">
//                   {c.thumbnail && <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />}
//                 </div>
//                 <h3 className="font-semibold mb-1">{c.title}</h3>
//                 <div className="flex items-center justify-between text-sm">
//                   <span className="text-gray-500">{c.difficulty}</span>
//                   <span className="font-bold text-primary-600">{c.pricingType === 'free' ? 'Free' : `₹${c.price}`}</span>
//                 </div>
//               </Link>
//             ))}
//           </div>
//         </section>
//       )}

//       <footer className="border-t border-gray-100 dark:border-gray-800 py-8 text-center text-sm text-gray-400">
//         © {new Date().getFullYear()} SMaRT Simulator. All rights reserved.
//       </footer>
//     </div>
//   );
// };

// export default LandingPage;



import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectCoverflow } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';
import {
  Cpu,
  Sparkle,
  BookOpen,
  Award,
  Users,
  ArrowRight,
  Zap,
  CircuitBoard,
  Sun,
  Moon,
  Menu,
  X,
  Star,
  ChevronDown,
  PlayCircle,
  CheckCircle2,
  Plus,
  Minus,
  Layers,
  Activity,
  Code2,
  ShieldCheck,
  TrendingUp,
  Globe2,
  Target,
  Gauge,
  Mail,
  Github,
  Linkedin,
  Twitter,
  Youtube,
} from 'lucide-react';
import { RootState } from '../store';
import { toggleTheme } from '../store/slices/themeSlice';
import api from '../api/axios';

interface CourseCard {
  _id: string;
  title: string;
  thumbnail?: string;
  price: number;
  pricingType: string;
  rating: number;
  difficulty: string;
}

/* ------------------------------------------------------------------ */
/*  Small reusable: animated counter (no extra dependency)             */
/* ------------------------------------------------------------------ */

const useCountUp = (end: number, inView: boolean, duration = 1800) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start: number | null = null;
    let frame: number;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setValue(Math.floor(progress * end));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, end, duration]);
  return value;
};

const Reveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}> = ({ children, className, delay = 0, y = 28 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  Static content                                                     */
/* ------------------------------------------------------------------ */

const navLinks = [
  { label: 'Simulator', href: '#simulator' },
  { label: 'Domains', href: '#domains' },
  { label: 'Courses', href: '#courses' },
  { label: 'Certification', href: '#certification' },
  { label: 'Pricing', href: '#pricing' },
];

const trustedBy = [
  'IEEE', 'RISC-V International', 'SEMI', 'VLSI Society of India', 'OpenChip Alliance',
  'EDA Collective', 'IIT Consortium', 'Fab Labs Network',
];

const stats = [
  { label: 'Learners Trained', value: 240000, suffix: '+', icon: Users },
  { label: 'Simulation Labs', value: 320, suffix: '+', icon: Activity },
  { label: 'Partner Institutions', value: 480, suffix: '+', icon: Globe2 },
  { label: 'Countries Reached', value: 62, suffix: '', icon: Target },
  { label: 'Placement Rate', value: 91, suffix: '%', icon: TrendingUp },
  { label: 'Industry Mentors', value: 640, suffix: '+', icon: Award },
];

const features = [
  {
    icon: BookOpen,
    tag: 'Learn by doing',
    title: 'Theory that turns into muscle memory',
    desc: 'Every module pairs a concept explanation with a hands-on lab, so ideas like timing closure or coverage-driven verification stop being abstract on day one.',
    points: ['Concept-to-lab in every module', 'Progress tracked automatically', 'Built by working chip engineers'],
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
  },
  {
    icon: CircuitBoard,
    tag: 'No installs, no licenses',
    title: 'A full EDA workspace, running in your browser',
    desc: 'SPICE, FPGA, and logic circuit simulators run on our cloud compute. Open a tab, and you have the same toolchain a design team uses on the floor.',
    points: ['SPICE, RTL & FPGA simulators', 'Zero local setup', 'Shareable simulation sessions'],
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
  },
  {
    icon: Award,
    tag: 'A credential that carries weight',
    title: 'QR-verified certificates hiring teams actually check',
    desc: 'Every certificate links to a verifiable credential page, listing the exact labs and tapeout project you completed — reviewed by our hiring partner network.',
    points: ['QR-verifiable credential page', 'Recognized by placement partners', 'Portfolio-ready project export'],
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80',
  },
];

const domains = [
  { name: 'VLSI Design', desc: 'Transistor to tapeout, full-custom and standard-cell.', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80' },
  { name: 'RTL Design', desc: 'Verilog & SystemVerilog architectures built for synthesis.', img: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=800&q=80' },
  { name: 'FPGA Engineering', desc: 'Reconfigurable logic, timing closure, hardware bring-up.', img: 'https://images.unsplash.com/photo-1601132359864-c974e79890ac?auto=format&fit=crop&w=800&q=80' },
  { name: 'PCB Design', desc: 'Layout, stack-ups, and signal integrity in practice.', img: 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?auto=format&fit=crop&w=800&q=80' },
  { name: 'Embedded Systems', desc: 'Firmware, RTOS, and bare-metal on real silicon.', img: 'https://images.unsplash.com/photo-1518432031352-d6fc5c10da5a?auto=format&fit=crop&w=800&q=80' },
  { name: 'ASIC Flow', desc: 'Front-to-back custom silicon, spec to GDSII.', img: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?auto=format&fit=crop&w=800&q=80' },
  { name: 'Verification', desc: 'UVM testbenches and coverage-driven methodology.', img: 'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?auto=format&fit=crop&w=800&q=80' },
  { name: 'Physical Design', desc: 'Floorplanning, placement, routing, and sign-off.', img: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&w=800&q=80' },
];

const simTools = [
  { icon: Activity, name: 'SPICE Analog Simulator', desc: 'Transient, AC, and DC sweep analysis on real circuit topologies.' },
  { icon: Layers, name: 'FPGA Waveform Viewer', desc: 'Inspect timing diagrams and signal transitions cycle by cycle.' },
  { icon: Code2, name: 'RTL Code Editor', desc: 'Write, lint, and synthesize Verilog/VHDL with live error checking.' },
  { icon: CircuitBoard, name: 'PCB Layout Studio', desc: 'Schematic capture through to routed board, all in one tab.' },
  { icon: Gauge, name: 'Logic Simulator', desc: 'Cycle-accurate simulation for combinational and sequential logic.' },
];

const journey = [
  { title: 'Foundations', desc: 'Digital logic, semiconductor physics, and circuit theory from first principles.' },
  { title: 'Simulation Labs', desc: 'Waveform-driven practice inside the built-in RTL, SPICE, and FPGA simulators.' },
  { title: 'Tapeout Project', desc: 'A guided, full-flow project — RTL through to a signed-off physical layout.' },
  { title: 'Certification', desc: 'A QR-verified credential, reviewed by our hiring partner network.' },
];

const hiringPartners = ['Qualcomm', 'Arm', 'Bosch', 'Analog Devices', 'MediaTek', 'NXP', 'Synopsys', 'Cadence'];

const pricingPlans = [
  { name: 'Individual', price: '₹1,499', period: '/mo', desc: 'For self-paced learners.', features: ['Full course library', 'Core simulators', 'Community forum', 'Completion certificates'], highlight: false },
  { name: 'Professional', price: '₹3,999', period: '/mo', desc: 'For engineers going deep.', features: ['Everything in Individual', 'Tapeout project access', '1:1 mentor reviews', 'QR-verified certification', 'Priority simulation queue'], highlight: true },
  { name: 'Enterprise', price: 'Custom', period: '', desc: 'For institutions & teams.', features: ['Everything in Professional', 'SSO & LMS integration', 'Cohort-level analytics', 'Custom curriculum builder', 'Dedicated success manager'], highlight: false },
];

const testimonials = [
  {
    name: 'Rahul Verma',
    role: 'Physical Design Engineer, Qualcomm',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    quote: 'The simulator mirrors real tape-out workflows closely enough that my first week on the job felt like a continuation of the course.',
  },
  {
    name: 'Sara Al-Farsi',
    role: 'FPGA Developer, Arm',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    quote: 'Being able to run timing closure experiments directly in the browser removed every excuse I had for not practicing.',
  },
  {
    name: 'Daniel Osei',
    role: 'Embedded Systems Lead, Bosch',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    quote: 'The certification carries real weight with hiring managers on my team.',
  },
];

const faqs = [
  {
    q: 'Do I need my own EDA tool licenses?',
    a: 'No. Everything runs in the browser on our cloud compute, so you can practice RTL, FPGA, and SPICE workflows without installing or licensing external EDA tools.',
  },
  {
    q: 'Are the certifications recognized by employers?',
    a: 'Yes — certificates are QR-verified and recognized by our placement partner network across the semiconductor and embedded industries.',
  },
  {
    q: 'Can my institution deploy this for a whole cohort?',
    a: 'Yes, our Enterprise plan includes SSO, LMS integration, and cohort-level analytics built for universities and corporate training teams.',
  },
  {
    q: 'What happens after I finish the tapeout project?',
    a: 'You receive a signed-off design review, a portfolio-ready writeup, and an invitation into the placement track with our hiring partners.',
  },
];

/* ------------------------------------------------------------------ */
/*  Navbar                                                             */
/* ------------------------------------------------------------------ */

const Navbar: React.FC<{ themeMode: string; onToggleTheme: () => void }> = ({ themeMode, onToggleTheme }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 shadow-sm'
          : 'bg-white/40 dark:bg-gray-950/40 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-600 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-primary-600/20">
            <Cpu size={20} />
          </div>
          <span className="font-bold text-lg text-gray-900 dark:text-white">SMaRT Simulator</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={themeMode}
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.2 }}
                className="block"
              >
                {themeMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <Link to="/login" className="btn-secondary text-sm">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm inline-flex items-center gap-1.5">
            Get Started <ArrowRight size={14} />
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button onClick={onToggleTheme} aria-label="Toggle theme" className="p-2 rounded-lg text-gray-600 dark:text-gray-300">
            {themeMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle menu" className="p-2 text-gray-700 dark:text-gray-200">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link) => (
                <a key={link.label} href={link.href} className="text-gray-700 dark:text-gray-200 text-sm font-medium" onClick={() => setMobileOpen(false)}>
                  {link.label}
                </a>
              ))}
              <div className="flex gap-3 pt-2">
                <Link to="/login" className="btn-secondary flex-1 text-center text-sm">Sign In</Link>
                <Link to="/register" className="btn-primary flex-1 text-center text-sm">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

const Hero: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary-400/20 dark:bg-primary-600/20 blur-3xl" />
        <div className="absolute top-40 -right-24 w-96 h-96 rounded-full bg-purple-400/20 dark:bg-purple-600/20 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.4] dark:opacity-[0.15] bg-[linear-gradient(rgba(0,0,0,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,.035)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(60%_50%_at_50%_20%,black,transparent)]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-medium px-3 py-1 rounded-full mb-6"
          >
            <Zap size={12} /> Master VLSI, PCB, FPGA & More
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-gray-900 dark:text-white"
          >
            Learn Semiconductor <br />
            <span className="bg-gradient-to-r from-primary-600 to-purple-500 bg-clip-text text-transparent">
              Design & Simulation
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto lg:mx-0 mb-8 text-lg"
          >
            The complete LMS for chip design education — theory, hands-on simulation labs, and
            industry-recognized certification, all in one platform.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center justify-center lg:justify-start gap-4 flex-wrap"
          >
            <Link to="/register" className="btn-primary px-6 py-3 inline-flex items-center gap-2">
              Start Learning <ArrowRight size={18} />
            </Link>
            <a href="#simulator" className="btn-secondary px-6 py-3 inline-flex items-center gap-2">
              <PlayCircle size={18} /> Watch Demo
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex items-center justify-center lg:justify-start gap-8"
          >
            {stats.slice(0, 3).map((s) => (
              <div key={s.label} className="text-center lg:text-left">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {s.value >= 1000 ? `${Math.floor(s.value / 1000)}K` : s.value}
                  {s.suffix}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative hidden lg:block"
        >
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-800">
            <motion.img
              style={{ y: imgY }}
              src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1100&q=80"
              alt="Semiconductor wafer under microscopic inspection"
              className="w-full h-[460px] object-cover"
            />
          </div>
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-6 -left-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xl px-4 py-3"
          >
            <p className="text-[10px] uppercase tracking-wider text-gray-400">Timing Closure</p>
            <p className="text-lg font-bold text-primary-600">98.4%</p>
          </motion.div>
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-6 -right-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-xl px-4 py-3"
          >
            <p className="text-[10px] uppercase tracking-wider text-gray-400">Active Simulations</p>
            <p className="text-lg font-bold text-primary-600">3,204</p>
          </motion.div>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/2 -right-4 flex items-center gap-1.5 rounded-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-lg px-3 py-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-medium text-gray-600 dark:text-gray-300">Live lab session</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};


/* ------------------------------------------------------------------ */
/*  Atom Orbit Animation                                               */
/* ------------------------------------------------------------------ */

const AtomOrbit: React.FC<{ size?: number }> = ({ size = 340 }) => {
  return (
    <div
      className="relative mx-auto"
      style={{ width: size, height: size }}
    >
      <style>{`
        @keyframes atom-spin-1 { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
        @keyframes atom-spin-2 { from { transform: translate(-50%, -50%) rotate(60deg); } to { transform: translate(-50%, -50%) rotate(420deg); } }
        @keyframes atom-spin-3 { from { transform: translate(-50%, -50%) rotate(120deg); } to { transform: translate(-50%, -50%) rotate(480deg); } }
        @keyframes atom-spin-1-rev { from { transform: translate(-50%, -50%) rotate(360deg); } to { transform: translate(-50%, -50%) rotate(0deg); } }
        @keyframes nucleus-pulse {
          0%, 100% { box-shadow: 0 0 18px 6px rgba(109,40,217,0.45), 0 0 40px 14px rgba(99,102,241,0.15); }
          50% { box-shadow: 0 0 26px 10px rgba(109,40,217,0.65), 0 0 55px 20px rgba(99,102,241,0.25); }
        }
        .atom-ring {
          position: absolute;
          top: 50%;
          left: 50%;
          border-radius: 50%;
          border: 1px solid rgba(99,102,241,0.28);
        }
        .dark .atom-ring { border-color: rgba(129,140,248,0.28); }
        .atom-electron {
          position: absolute;
          top: -6px;
          left: 50%;
          width: 12px;
          height: 12px;
          margin-left: -6px;
          border-radius: 50%;
        }
        .atom-electron::after {
          content: '';
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          filter: blur(4px);
          background: inherit;
          opacity: 0.6;
        }
      `}</style>

      {/* Orbit ring 1 */}
      <div
        className="atom-ring"
        style={{
          width: size,
          height: size * 0.42,
          animation: 'atom-spin-1 9s linear infinite',
        }}
      >
        <span className="atom-electron" style={{ background: '#6366f1' }} />
      </div>

      {/* Orbit ring 2 (60deg tilt) */}
      <div
        className="atom-ring"
        style={{
          width: size,
          height: size * 0.42,
          transform: 'translate(-50%, -50%) rotate(60deg)',
          animation: 'atom-spin-2 12.5s linear infinite',
        }}
      >
        <span className="atom-electron" style={{ background: '#a855f7' }} />
      </div>

      {/* Orbit ring 3 (120deg tilt, reverse direction) */}
      <div
        className="atom-ring"
        style={{
          width: size,
          height: size * 0.42,
          transform: 'translate(-50%, -50%) rotate(120deg)',
          animation: 'atom-spin-3 15s linear infinite reverse',
        }}
      >
        <span className="atom-electron" style={{ background: '#22d3ee' }} />
      </div>

      {/* Nucleus */}
      <motion.div
        className="absolute top-1/2 left-1/2 rounded-full"
        style={{
          width: 28,
          height: 28,
          marginTop: -14,
          marginLeft: -14,
          background: 'radial-gradient(circle at 30% 30%, #c4b5fd, #6d28d9)',
          animation: 'nucleus-pulse 2.4s ease-in-out infinite',
        }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
};



/* ------------------------------------------------------------------ */
/*  Atomic Precision section                                           */
/* ------------------------------------------------------------------ */

const AtomicPrecision: React.FC = () => (
  <section className="relative overflow-hidden py-24 bg-white dark:bg-gray-950">
    <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-14 items-center">
      <Reveal className="order-2 lg:order-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-4">
          <Zap size={14} /> From electron to wafer
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 leading-snug">
          Understand the physics behind every transistor
        </h2>
        <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-6 max-w-md">
          Semiconductor design starts at the atomic level. Our simulators visualize
          the same electron behavior, doping, and charge transport principles that
          govern real silicon — before you ever touch a schematic.
        </p>
        <ul className="space-y-3">
          {['Atomic-level circuit intuition', 'Doping & carrier behavior labs', 'From physics to fabrication'].map((p) => (
            <li key={p} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
              <span className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                <CheckCircle2 size={12} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.1} className="order-1 lg:order-2 flex justify-center">
        <AtomOrbit size={360} />
      </Reveal>
    </div>
  </section>
);


/* ------------------------------------------------------------------ */
/*  Scroll-Reveal Orbit — topics converge on a center circle on scroll */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  Scroll-Reveal Orbit — topics bloom from a center circle on scroll  */
/*                                                                      */
/*  Required imports (add these to the top of your file):              */
/*    import React, { useRef, useState, useEffect } from 'react';      */
/*    import { motion, useScroll, useTransform } from 'framer-motion'; */
/*    import {                                                          */
/*      Code2, CircuitBoard, Layers, ShieldCheck, Gauge, Activity,     */
/*      Sparkle, ChevronDown,                                          */
/*    } from 'lucide-react';                                           */
/* ------------------------------------------------------------------ */

const ORBIT_RADIUS = 230; // single uniform radius -> perfect hexagon, no more lopsided spacing
const CENTER_R = 64; // half of the center chip's width — traces start at its edge, not its middle

// Where a ray at `angleRad` exits a square of half-size `half` — used so PCB traces
// leave the chip package at its actual edge instead of an approximated circle.
function squareEdgePoint(angleRad: number, half: number) {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const t = Math.min(half / Math.abs(cos), half / Math.abs(sin));
  return { x: cos * t, y: sin * t };
}

// 3 evenly-spaced pin positions per side of the chip package, in px from center.
const CHIP_PINS = [-32, 0, 32];

const scrollTopics = [
  { label: 'RTL Design', icon: Code2, angle: -150 },
  { label: 'VLSI', icon: CircuitBoard, angle: -90 },
  { label: 'FPGA', icon: Layers, angle: -30 },
  { label: 'Verification', icon: ShieldCheck, angle: 30 },
  { label: 'Physical Design', icon: Gauge, angle: 90 },
  { label: 'PCB Layout', icon: Activity, angle: 150 },
];

const ScrollOrbitReveal: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Responsive radius — the old fixed px orbit blew way past small viewports.
  const [scaleFactor, setScaleFactor] = useState(1);
  useEffect(() => {
    const updateScale = () => {
      const w = window.innerWidth;
      if (w < 480) setScaleFactor(0.48);
      else if (w < 768) setScaleFactor(0.66);
      else if (w < 1024) setScaleFactor(0.85);
      else setScaleFactor(1);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const headingOpacity = useTransform(scrollYProgress, [0, 0.08], [0, 1]);
  const headingY = useTransform(scrollYProgress, [0, 0.08], [16, 0]);

  const clusterRotate = useTransform(scrollYProgress, [0.85, 1], [0, 8]);
  const circleScale = useTransform(scrollYProgress, [0, 0.12, 0.2], [0.5, 1.12, 1]);
  const circleOpacity = useTransform(scrollYProgress, [0, 0.08], [0.3, 1]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 180]);

  const progressHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  // Ghost constellation fades out once the real orbit takes over.
  const ghostOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);
  // "Scroll to explore" hint fades out the instant scrolling begins.
  const hintOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  // The circuit-trace pulses stay alive at low opacity even after the real orbit
  // has formed, so the layout never goes back to reading as empty.
  const circuitOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0.4]);

  const radius = ORBIT_RADIUS * scaleFactor;

  return (
    <section ref={sectionRef} className="relative h-[240vh]">
      <div className="sticky top-0 h-screen flex flex-col overflow-hidden bg-gradient-to-b from-gray-50 via-white to-gray-50 dark:from-gray-900/40 dark:via-gray-950 dark:to-gray-900/40">

        {/* Ambient background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full bg-primary-400/10 dark:bg-primary-600/10 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.35] dark:opacity-[0.12] bg-[radial-gradient(circle_at_1px_1px,rgba(99,102,241,0.35)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(60%_60%_at_50%_50%,black,transparent)]" />
        </div>

        {/* Scroll progress rail */}
        <div className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col items-center gap-3 z-20">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 rotate-90 origin-center mb-8 whitespace-nowrap">Scroll</span>
          <div className="relative w-[3px] h-40 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <motion.div
              style={{ height: progressHeight }}
              className="absolute bottom-0 left-0 w-full rounded-full bg-gradient-to-t from-primary-600 to-purple-400"
            />
          </div>
        </div>

        {/* HEADING — its own row now, not absolutely stacked on the orbit, so it can never collide with it */}
        <motion.div
          style={{ opacity: headingOpacity, y: headingY }}
          className="relative z-20 shrink-0 text-center px-4 pt-14 md:pt-16 pb-2 md:pb-4"
        >
          <div className="inline-flex items-center gap-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-medium px-3 py-1 rounded-full mb-4">
            <Sparkle size={12} /> The full picture
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Every Discipline, Orbiting One Core Skillset
          </h2>
          <p className="text-gray-500 dark:text-gray-400">Keep scrolling — watch the domains bloom outward.</p>
        </motion.div>

        {/* ORBIT — centers itself in whatever space is left under the heading */}
        <motion.div
          style={{ rotate: clusterRotate }}
          className="relative flex-1 w-full flex items-center justify-center min-h-0"
        >
          {/* Ambient constellation — always gently alive, so the space never reads as empty pre-scroll */}
          <motion.div
            style={{ opacity: ghostOpacity }}
            animate={{ rotate: 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            {scrollTopics.map((t, i) => {
              const rad = (t.angle * Math.PI) / 180;
              const x = Math.cos(rad) * radius;
              const y = Math.sin(rad) * radius;
              return (
                <motion.span
                  key={`ghost-${t.label}`}
                  className="absolute w-2 h-2 rounded-full bg-primary-400/40 dark:bg-primary-500/40"
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  animate={{ opacity: [0.25, 0.75, 0.25], scale: [1, 1.5, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
                />
              );
            })}
            <div
              className="absolute rounded-full border border-dashed border-primary-300/30 dark:border-primary-600/20"
              style={{ width: radius * 2, height: radius * 2 }}
            />
          </motion.div>

          {/* SVG connecting lines — now start at the center chip's edge, not its middle */}
          <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" style={{ zIndex: 4 }}>
            {/* Live PCB traces — a signature element, not decoration: this is what a chip
                actually looks like doing something, so the space reads as "at work" even
                before you scroll a pixel, and it never fully goes away afterwards either. */}
            <motion.g style={{ opacity: circuitOpacity }} transform="translate(50%, 50%)">
              {scrollTopics.map((t, i) => {
                const rad = (t.angle * Math.PI) / 180;
                const edge = squareEdgePoint(rad, CENTER_R);
                const node = { x: Math.cos(rad) * radius, y: Math.sin(rad) * radius };
                const via1 = { x: edge.x + (node.x - edge.x) * 0.38, y: edge.y + (node.y - edge.y) * 0.38 };
                const via2 = { x: edge.x + (node.x - edge.x) * 0.72, y: edge.y + (node.y - edge.y) * 0.72 };
                return (
                  <g key={`trace-${t.label}`}>
                    <line
                      x1={edge.x}
                      y1={edge.y}
                      x2={node.x}
                      y2={node.y}
                      stroke="currentColor"
                      className="text-primary-400/25 dark:text-primary-500/20"
                      strokeWidth={1}
                      strokeDasharray="1 5"
                    />
                    {[via1, via2].map((v, vi) => (
                      <rect
                        key={vi}
                        x={v.x - 2.5}
                        y={v.y - 2.5}
                        width={5}
                        height={5}
                        transform={`rotate(45 ${v.x} ${v.y})`}
                        className="fill-primary-300/40 dark:fill-primary-500/30"
                      />
                    ))}
                    <motion.circle
                      r={2.4}
                      className="fill-primary-400 dark:fill-purple-400"
                      style={{ filter: 'drop-shadow(0 0 4px rgba(168,85,247,0.9))' }}
                      animate={{
                        cx: [edge.x, node.x],
                        cy: [edge.y, node.y],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        repeatDelay: 1.4,
                        delay: i * 0.3,
                        ease: 'easeInOut',
                      }}
                    />
                  </g>
                );
              })}
            </motion.g>

            <g transform="translate(50%, 50%)">
              {scrollTopics.map((t, i) => {
                const start = 0.15 + i * 0.1;
                const end = start + 0.22;
                const rad = (t.angle * Math.PI) / 180;
                const x1 = Math.cos(rad) * CENTER_R;
                const y1 = Math.sin(rad) * CENTER_R;
                const x2 = Math.cos(rad) * radius;
                const y2 = Math.sin(rad) * radius;
                const pathLength = useTransform(scrollYProgress, [start, end], [0, 1]);
                const lineOpacity = useTransform(scrollYProgress, [start, start + 0.05], [0, 0.5]);
                return (
                  <motion.line
                    key={`line-${t.label}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="url(#orbitGradient)"
                    strokeWidth={1.5}
                    style={{ pathLength, opacity: lineOpacity }}
                  />
                );
              })}
              <defs>
                <linearGradient id="orbitGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </g>
          </svg>

          {/* Rotating dashed ring for extra ambient motion */}
          <motion.div
            style={{ rotate: ringRotate, opacity: circleOpacity }}
            className="absolute rounded-full border border-dashed border-primary-400/40 dark:border-primary-500/30 w-44 h-44 z-[6]"
          />

          {/* Center circle — an actual IC package, pins and all, so "Chip Design" is literal */}
          <motion.div
            style={{ scale: circleScale, opacity: circleOpacity }}
            className="relative z-10 w-32 h-32 rounded-2xl flex items-center justify-center text-white font-semibold text-sm text-center shadow-2xl"
          >
            {/* Pin nubs on all four sides */}
            {CHIP_PINS.map((off) => (
              <React.Fragment key={`pin-${off}`}>
                <span
                  className="absolute -top-1.5 w-2 h-2 rounded-[1px] bg-primary-300 dark:bg-primary-600"
                  style={{ left: `calc(50% + ${off}px - 4px)` }}
                />
                <span
                  className="absolute -bottom-1.5 w-2 h-2 rounded-[1px] bg-primary-300 dark:bg-primary-600"
                  style={{ left: `calc(50% + ${off}px - 4px)` }}
                />
                <span
                  className="absolute -left-1.5 w-2 h-2 rounded-[1px] bg-primary-300 dark:bg-primary-600"
                  style={{ top: `calc(50% + ${off}px - 4px)` }}
                />
                <span
                  className="absolute -right-1.5 w-2 h-2 rounded-[1px] bg-primary-300 dark:bg-primary-600"
                  style={{ top: `calc(50% + ${off}px - 4px)` }}
                />
              </React.Fragment>
            ))}

            <motion.div
              className="absolute inset-0 rounded-2xl"
              animate={{
                boxShadow: [
                  '0 0 30px 8px rgba(99,102,241,0.3)',
                  '0 0 46px 14px rgba(99,102,241,0.5)',
                  '0 0 30px 8px rgba(99,102,241,0.3)',
                ],
              }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ background: 'radial-gradient(circle at 35% 30%, #a78bfa, #4f46e5 70%)' }}
            />
            {/* Faint die-etch grid, like a chip's silicon surface */}
            <div className="absolute inset-3 rounded-lg opacity-[0.15] bg-[linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] bg-[size:10px_10px]" />
            <span className="relative z-10 px-3 leading-tight">Chip<br />Design</span>
          </motion.div>

          {/* Orbiting topic cards — now bloom OUT from the center instead of flying in from far corners,
              which is what was cutting across the heading and across each other. */}
          {scrollTopics.map((t, i) => {
            const start = 0.15 + i * 0.1;
            const mid = start + 0.16;
            const end = start + 0.24;
            const rad = (t.angle * Math.PI) / 180;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            const opacity = useTransform(scrollYProgress, [start, start + 0.06], [0, 1]);
            const posX = useTransform(scrollYProgress, [start, mid, end], [0, x * 1.08, x]);
            const posY = useTransform(scrollYProgress, [start, mid, end], [0, y * 1.08, y]);
            const scale = useTransform(scrollYProgress, [start, mid, end], [0.25, 1.08, 1]);
            const rotate = useTransform(scrollYProgress, [start, end], [-10, 0]);

            return (
              <motion.div
                key={t.label}
                style={{ x: posX, y: posY, opacity, scale, rotate }}
                className="absolute z-[8] flex flex-col items-center gap-2 w-24"
              >
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center justify-center text-primary-600 dark:text-primary-400">
                  <t.icon size={22} />
                </div>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center whitespace-nowrap">{t.label}</span>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Scroll hint — sibling of the orbit, NOT a child, so it never inherits clusterRotate */}
        <motion.div
          style={{ opacity: hintOpacity }}
          className="absolute bottom-6 left-0 right-0 flex flex-col items-center gap-1 z-20 pointer-events-none"
        >
          <span className="text-[11px] uppercase tracking-widest text-gray-400">Scroll to explore</span>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
            <ChevronDown size={16} className="text-primary-500" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};



/* ------------------------------------------------------------------ */
/*  Trusted-by marquee                                                 */
/* ------------------------------------------------------------------ */

const TrustedBy: React.FC = () => (
  <section className="border-y border-gray-100 dark:border-gray-800 py-8 bg-white dark:bg-gray-950">
    <style>{`
      @keyframes smrt-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      .smrt-marquee-track { animation: smrt-marquee 26s linear infinite; }
    `}</style>
    <p className="text-center text-xs uppercase tracking-[0.2em] text-gray-400 mb-5">
      Trusted by labs, universities & hiring partners worldwide
    </p>
    <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
      <div className="smrt-marquee-track flex gap-14 w-max">
        {[...trustedBy, ...trustedBy].map((name, i) => (
          <span key={i} className="text-lg font-semibold whitespace-nowrap text-gray-400 dark:text-gray-600">
            {name}
          </span>
        ))}
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  Stats strip                                                        */
/* ------------------------------------------------------------------ */

const StatsStrip: React.FC = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <section ref={ref} className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 py-14">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {stats.map((s) => {
          const count = useCountUp(s.value, inView);
          return (
            <div key={s.label} className="text-center rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 py-6 px-3">
              <div className="mx-auto mb-2 w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                <s.icon size={16} />
              </div>
              <div className="text-2xl font-extrabold text-gray-900 dark:text-white">
                {count.toLocaleString()}
                {s.suffix}
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
const TiltCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [glow, setGlow] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateY = ((x - centerX) / centerX) * 8;
    const rotateX = -((y - centerY) / centerY) * 8;
    setTilt({ rotateX, rotateY });
    setGlow({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setHovered(false);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      animate={{ y: hovered ? 0 : [0, -8, 0] }}
      transition={{ y: { duration: 4, repeat: hovered ? 0 : Infinity, ease: 'easeInOut' } }}
      style={{ perspective: 1000 }}
      className={className}
    >
      <motion.div
        animate={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY, scale: hovered ? 1.03 : 1 }}
        transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.5 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-xl"
      >
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-3xl transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(400px circle at ${glow.x}% ${glow.y}%, rgba(56,189,248,0.35), transparent 60%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-3xl transition-colors duration-300"
          style={{
            boxShadow: hovered
              ? 'inset 0 0 0 1px rgba(56,189,248,0.6), 0 0 25px rgba(56,189,248,0.25)'
              : 'inset 0 0 0 1px transparent',
          }}
        />
        {children}
      </motion.div>
    </motion.div>
  );
};


/* ------------------------------------------------------------------ */
/*  Features — alternating large image sections                       */
/* ------------------------------------------------------------------ */

const Features: React.FC = () => (
  <section className="max-w-7xl mx-auto px-4 py-24">
    <Reveal className="text-center max-w-xl mx-auto mb-16">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Why SMaRT Simulator</h2>
      <p className="text-gray-500 dark:text-gray-400">Built like a fab. Taught like a classroom.</p>
    </Reveal>

    <div className="flex flex-col gap-24">
      {features.map((f, i) => (
        <div
          key={f.title}
          className={`grid lg:grid-cols-2 gap-10 lg:gap-16 items-center ${i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''}`}
        >
         <Reveal>
            <TiltCard>
              <img src={f.image} alt={f.title} className="w-full h-80 lg:h-96 object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </TiltCard>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-4">
              <f.icon size={14} /> {f.tag}
            </div>
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4 leading-snug">{f.title}</h3>
            <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-6 max-w-md">{f.desc}</p>
            <ul className="space-y-3">
              {f.points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                  <span className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={12} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  Platform preview — CSS-built dashboard mockup                      */
/* ------------------------------------------------------------------ */

const PlatformPreview: React.FC = () => {
  const bars = [40, 65, 30, 80, 55, 95, 60, 75, 45, 88, 52, 70];
  return (
    <section className="bg-gray-50 dark:bg-gray-900/40 py-24">
      <div className="max-w-5xl mx-auto px-4">
        <Reveal className="text-center max-w-xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Your Entire Lab, One Dashboard</h2>
          <p className="text-gray-500 dark:text-gray-400">Track labs, run simulations, and review tapeout progress without leaving the browser.</p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-t-2xl border border-b-0 border-gray-200 dark:border-gray-800 bg-gray-900 dark:bg-black px-4 py-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="ml-3 text-[11px] font-mono text-gray-500">smart-simulator.io/dashboard</span>
          </div>
          <div className="rounded-b-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-2xl p-6 grid md:grid-cols-[180px_1fr] gap-6">
            <div className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
              {['Overview', 'RTL Simulator', 'SPICE Lab', 'FPGA Bench', 'Tapeout Project', 'Certification'].map((n, i) => (
                <div
                  key={n}
                  className={`px-3 py-2 rounded-lg text-xs whitespace-nowrap ${
                    i === 1
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {n}
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-end gap-1.5 h-28 border border-gray-100 dark:border-gray-800 rounded-xl p-3 bg-gray-50 dark:bg-gray-900/60">
                {bars.map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    whileInView={{ height: `${h}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.04 }}
                    className="flex-1 rounded-t bg-gradient-to-t from-primary-600 to-purple-400"
                  />
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {['adder_8bit.v — synthesis clean', 'counter_tb.sv — 98% coverage', 'spice_opamp.cir — sim complete'].map((r) => (
                  <div key={r} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500" /> {r}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Domains grid                                                       */
/* ------------------------------------------------------------------ */

const Domains: React.FC = () => (
  <section id="domains" className="max-w-7xl mx-auto px-4 py-24">
    <Reveal className="text-center max-w-xl mx-auto mb-14">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Eight Disciplines, One Flow</h2>
      <p className="text-gray-500 dark:text-gray-400">Pick a specialization — or move through all of them.</p>
    </Reveal>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      {domains.map((d, i) => (
        <Reveal key={d.name} delay={(i % 4) * 0.06}>
          <div className="group relative h-56 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800">
            <img src={d.img} alt={d.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/0" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <h3 className="text-white font-semibold text-sm">{d.name}</h3>
              <p className="text-white/70 text-xs mt-1 max-h-0 opacity-0 group-hover:max-h-12 group-hover:opacity-100 transition-all duration-500">
                {d.desc}
              </p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  Simulator showcase slider                                          */
/* ------------------------------------------------------------------ */

const SimulatorShowcase: React.FC = () => {
  return (
    <section id="simulator" className="bg-gray-50 dark:bg-gray-900/40 py-24">
      <div className="max-w-7xl mx-auto px-4">
        <Reveal className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">One Workspace, Every Tool</h2>
          <p className="text-gray-500 dark:text-gray-400">Everything a chip designer needs, running in your browser.</p>
        </Reveal>
        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={20}
          slidesPerView={1.1}
          autoplay={{ delay: 3200, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } }}
          className="!pb-12"
        >
          {simTools.map((tool) => (
            <SwiperSlide key={tool.name}>
              <div className="card h-full">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 mb-4">
                  <tool.icon size={20} />
                </div>
                <h3 className="font-semibold mb-1.5 text-gray-900 dark:text-white">{tool.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{tool.desc}</p>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Featured courses (real API data, with skeleton fallback)           */
/* ------------------------------------------------------------------ */

const CourseSkeleton: React.FC = () => (
  <div className="card animate-pulse">
    <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg mb-3" />
    <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-3/4 mb-2" />
    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/2" />
  </div>
);

const FeaturedCourses: React.FC<{ courses: CourseCard[]; loading: boolean }> = ({ courses, loading }) => {
  if (!loading && courses.length === 0) return null;

  return (
    <section id="courses" className="max-w-7xl mx-auto px-4 py-24">
      <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
        <Reveal>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Featured Courses</h2>
          <p className="text-gray-500 dark:text-gray-400">Learn from engineers who ship silicon.</p>
        </Reveal>
        <Link to="/login" className="text-primary-600 dark:text-primary-400 text-sm font-semibold inline-flex items-center gap-1">
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <CourseSkeleton key={i} />
          ))}
        </div>
      ) : (
        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={20}
          slidesPerView={1.1}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
          className="!pb-12"
        >
          {courses.map((c) => (
            <SwiperSlide key={c._id}>
              <Link to="/login" className="card hover:shadow-lg transition-shadow group h-full block">
                <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg mb-3 overflow-hidden relative">
                  {c.thumbnail && (
                    <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
                    <PlayCircle className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={36} />
                  </div>
                </div>
                <h3 className="font-semibold mb-1 text-gray-900 dark:text-white">{c.title}</h3>
                <div className="flex items-center gap-1 text-amber-500 text-xs mb-2">
                  <Star size={12} className="fill-current" /> {c.rating?.toFixed?.(1) ?? c.rating}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">{c.difficulty}</span>
                  <span className="font-bold text-primary-600 dark:text-primary-400">
                    {c.pricingType === 'free' ? 'Free' : `₹${c.price}`}
                  </span>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Learning journey timeline                                          */
/* ------------------------------------------------------------------ */

const Journey: React.FC = () => (
  <section className="bg-gray-50 dark:bg-gray-900/40 py-24">
    <div className="max-w-6xl mx-auto px-4">
      <Reveal className="text-center max-w-xl mx-auto mb-16">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Four Stages, One Continuous Path</h2>
        <p className="text-gray-500 dark:text-gray-400">From first gate to a signed-off tapeout.</p>
      </Reveal>
      <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="hidden lg:block absolute top-6 left-0 right-0 h-px bg-gray-200 dark:bg-gray-800" />
        {journey.map((j, i) => (
          <Reveal key={j.title} delay={i * 0.1}>
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-primary-500 bg-white dark:bg-gray-950 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold relative z-10">
                {i + 1}
              </div>
              <h3 className="mt-5 font-semibold text-gray-900 dark:text-white">{j.title}</h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{j.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  Certification                                                      */
/* ------------------------------------------------------------------ */

const Certification: React.FC = () => (
  <section id="certification" className="max-w-7xl mx-auto px-4 py-24">
    <div className="grid lg:grid-cols-2 gap-14 items-center">
      <Reveal>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">A Credential You Can Prove</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md leading-relaxed mb-6">
          Every certificate ships with a QR-verifiable credential page, a digital badge, and a summary
          of the exact labs and tapeout project you completed.
        </p>
        <div className="flex flex-wrap gap-2">
          {['QR Verification', 'Digital Badges', 'Portfolio Export', 'LinkedIn Sync'].map((f) => (
            <span key={f} className="px-3 py-1.5 rounded-full text-xs border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300">
              {f}
            </span>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/10 p-8 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm tracking-wide text-gray-900 dark:text-white">SMaRT SIMULATOR</span>
            <div className="w-8 h-8 rounded bg-[repeating-conic-gradient(#0f172a_0%_25%,transparent_0%_50%)] dark:bg-[repeating-conic-gradient(#fff_0%_25%,transparent_0%_50%)] bg-[length:6px_6px] opacity-70" />
          </div>
          <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-gray-400">Certificate of Completion</p>
          <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">RTL to GDSII: The Complete ASIC Flow</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Awarded to Ananya Krishnan · ID SMT-88213-AC</p>
          <div className="mt-8 flex items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-5">
            <span className="text-xs text-gray-400">Issued 04 Jun 2026</span>
            <span className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Award size={16} />
            </span>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  Testimonials slider                                                */
/* ------------------------------------------------------------------ */

const Testimonials: React.FC = () => {
  return (
    <section className="bg-gray-50 dark:bg-gray-900/40 py-24">
      <div className="max-w-4xl mx-auto px-4">
        <Reveal className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Success Stories</h2>
          <p className="text-gray-500 dark:text-gray-400">Careers built on real simulation experience.</p>
        </Reveal>
        <Swiper
          modules={[Autoplay, Pagination, EffectCoverflow]}
          effect="coverflow"
          centeredSlides
          coverflowEffect={{ rotate: 0, stretch: 0, depth: 100, modifier: 1.5, slideShadows: false }}
          spaceBetween={24}
          slidesPerView={1}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          className="!pb-12"
        >
          {testimonials.map((t) => (
            <SwiperSlide key={t.name}>
              <div className="card text-center py-10 px-8">
                <div className="flex justify-center gap-1 text-amber-400 mb-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} className="fill-current" />
                  ))}
                </div>
                <p className="text-lg text-gray-800 dark:text-gray-100 leading-relaxed max-w-2xl mx-auto mb-6">
                  "{t.quote}"
                </p>
                <div className="flex items-center justify-center gap-3">
                  <img src={t.image} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-primary-500/40" />
                  <div className="text-left">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{t.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Career / placement                                                 */
/* ------------------------------------------------------------------ */

const Career: React.FC = () => (
  <section className="max-w-7xl mx-auto px-4 py-24">
    <div className="grid lg:grid-cols-2 gap-14 items-center">
      <Reveal>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Where Our Engineers End Up</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md leading-relaxed mb-8">
          Certified graduates enter a placement track with direct referrals into hiring partners
          across the semiconductor industry.
        </p>
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <div className="text-3xl font-extrabold text-gray-900 dark:text-white">₹14.2L</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">avg. starting salary</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900 dark:text-white">6 mo.</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">avg. time to offer</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {hiringPartners.map((c) => (
            <span key={c} className="px-3 py-1.5 rounded-full text-xs border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300">
              {c}
            </span>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.1} className="space-y-4">
        {['Foundations', 'Domain specialization', 'Tapeout project', 'Certification', 'Partner interviews', 'Offer'].map((step, i) => (
          <div key={step}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-gray-700 dark:text-gray-300">{String(i + 1).padStart(2, '0')} · {step}</span>
            </div>
            <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${100 - i * 12}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.08 }}
                className="h-full rounded-full bg-gradient-to-r from-primary-600 to-purple-500"
              />
            </div>
          </div>
        ))}
      </Reveal>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  Pricing                                                             */
/* ------------------------------------------------------------------ */

const Pricing: React.FC = () => (
  <section id="pricing" className="bg-gray-50 dark:bg-gray-900/40 py-24">
    <div className="max-w-6xl mx-auto px-4">
      <Reveal className="text-center max-w-xl mx-auto mb-14">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Simple Plans, Real Silicon</h2>
        <p className="text-gray-500 dark:text-gray-400">Start free, upgrade when you're ready to go deep.</p>
      </Reveal>
      <div className="grid md:grid-cols-3 gap-6">
        {pricingPlans.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.08}>
            <div
              className={`relative rounded-2xl border p-8 h-full flex flex-col ${
                p.highlight
                  ? 'border-primary-500 bg-white dark:bg-gray-950 shadow-xl scale-[1.03]'
                  : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950'
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-8 bg-primary-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Most popular
                </span>
              )}
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">{p.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{p.desc}</p>
              <div className="mt-6 flex items-end gap-1">
                <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{p.price}</span>
                <span className="text-sm text-gray-400 pb-1">{p.period}</span>
              </div>
              <ul className="mt-6 space-y-3 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <CheckCircle2 size={15} className="text-primary-600 dark:text-primary-400 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className={`mt-8 w-full text-center ${p.highlight ? 'btn-primary' : 'btn-secondary'}`}
              >
                {p.highlight ? 'Start free trial' : p.name === 'Enterprise' ? 'Talk to sales' : 'Get started'}
              </Link>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */

const FAQ: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section className="max-w-3xl mx-auto px-4 py-24">
      <Reveal className="text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Questions, Answered</h2>
      </Reveal>
      <div className="space-y-3">
        {faqs.map((f, i) => {
          const isOpen = openIdx === i;
          return (
            <div key={f.q} className="card p-0 overflow-hidden">
              <button
                onClick={() => setOpenIdx(isOpen ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
              >
                <span className="font-medium text-gray-900 dark:text-white text-sm">{f.q}</span>
                <span className={`shrink-0 p-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                  {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                    <p className="px-6 pb-5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Newsletter + CTA                                                   */
/* ------------------------------------------------------------------ */

const Newsletter: React.FC = () => (
  <section className="max-w-4xl mx-auto px-4 pb-4 text-center">
    <Reveal>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Get the next lab in your inbox</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">One dispatch a week. New labs, industry notes, no noise.</p>
      <form onSubmit={(e) => e.preventDefault()} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
        <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <Mail size={16} className="text-gray-400" />
          <input type="email" required placeholder="you@company.com" className="bg-transparent outline-none text-sm w-full text-gray-900 dark:text-white placeholder:text-gray-400" />
        </div>
        <button type="submit" className="btn-primary">Subscribe</button>
      </form>
    </Reveal>
  </section>
);

const CTA: React.FC = () => (
  <section className="max-w-7xl mx-auto px-4 py-20">
    <Reveal>
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary-600 to-purple-600 px-8 py-14 text-center">
        <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,white,transparent_35%)]" />
        <h2 className="text-3xl font-bold text-white mb-3">Ready to start building silicon?</h2>
        <p className="text-white/80 max-w-lg mx-auto mb-8">
          Join thousands of engineers learning chip design the practical way.
        </p>
        <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-600 font-semibold px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors">
          Get Started Free <ArrowRight size={18} />
        </Link>
      </div>
    </Reveal>
  </section>
);




/* ------------------------------------------------------------------ */
/*  Footer                                                              */
/* ------------------------------------------------------------------ */

const Footer: React.FC = () => (
  <footer className="border-t border-gray-100 dark:border-gray-800 pt-16 pb-8 bg-white dark:bg-gray-950">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-2 md:grid-cols-6 gap-10">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white">
              <Cpu size={16} />
            </div>
            <span className="font-semibold text-gray-900 dark:text-white text-sm">SMaRT Simulator</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
            The learning platform for the semiconductor industry — from first gate to tapeout.
          </p>
          <div className="flex gap-2 mt-5">
            {[Linkedin, Twitter, Youtube, Github].map((Icon, i) => (
              <a key={i} href="#" className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-800 flex items-center justify-center text-gray-500 hover:text-primary-600 hover:border-primary-300 transition-colors">
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>
        {[
          { h: 'Product', items: ['Simulator', 'Courses', 'Certification', 'Pricing'] },
          { h: 'Company', items: ['About', 'Careers', 'Contact'] },
          { h: 'Resources', items: ['Journal', 'Documentation', 'Community'] },
          { h: 'Legal', items: ['Privacy', 'Terms', 'Security'] },
        ].map((col) => (
          <div key={col.h}>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">{col.h}</div>
            <ul className="space-y-2.5">
              {col.items.map((it) => (
                <li key={it}>
                  <a href="#" className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {it}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-14 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-sm text-gray-400">© {new Date().getFullYear()} SMaRT Simulator. All rights reserved.</p>
        <div className="flex items-center gap-2 text-gray-400 text-xs">
          <ShieldCheck size={14} className="text-emerald-500" /> Trusted by 480+ institutions
        </div>
      </div>
    </div>
  </footer>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const LandingPage: React.FC = () => {
  const dispatch = useDispatch();
  const themeMode = useSelector((state: RootState) => state.theme.mode);
  const [courses, setCourses] = useState<CourseCard[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    api
      .get('/courses?limit=6&isFeatured=true')
      .then((res) => setCourses(res.data.data))
      .catch(() => {})
      .finally(() => setLoadingCourses(false));
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar themeMode={themeMode} onToggleTheme={() => dispatch(toggleTheme())} />
      <Hero />
      <TrustedBy />
      <AtomicPrecision /> 
      <ScrollOrbitReveal /> 
      <StatsStrip />
      <Features />
      <PlatformPreview />
      <Domains />
      <SimulatorShowcase />
      <FeaturedCourses courses={courses} loading={loadingCourses} />
      <Journey />
      <Certification />
      <Testimonials />
      <Career />
      <Pricing />
      <FAQ />
      <Newsletter />
      <CTA />
      <Footer />
    </div>
  );
};

export default LandingPage;