/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Atom, BookOpen, GraduationCap, Phone, MapPin, 
  Mail, Calendar, Users, Award, ShieldCheck, CheckCircle, 
  ArrowRight, Key, ArrowLeft, Send, Sparkles, Printer, Lock
} from 'lucide-react';
import { globalStateEngine, INITIAL_BATCHES } from '../mockData';
import { BatchType, UserProfile } from '../types';

interface LandingPageProps {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
  onLoginSuccess: (user: UserProfile) => void;
  onStateChange: () => void;
  onOtpGenerated: (otp: string) => void;
}

export default function LandingPage({ theme, setTheme, onLoginSuccess, onStateChange, onOtpGenerated }: LandingPageProps) {
  // Navigation states: 'home' | 'login' | 'register' | 'recovery' | 'otp_verify' | 'registered_success'
  const [view, setView] = useState<'home' | 'login' | 'register' | 'recovery' | 'otp_verify' | 'registered_success'>('home');
  
  // Auth Form states
  const [loginBarcode, setLoginBarcode] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regYear, setRegYear] = useState('2026');
  const [regBatch, setRegBatch] = useState<BatchType>('2026 A/L Physics');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');

  // Generated OTP state
  const [currentOtp, setCurrentOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [newUserRef, setNewUserRef] = useState<UserProfile | null>(null);

  // Password Recovery state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryOtp, setRecoveryOtp] = useState('');
  const [recoveryOtpInput, setRecoveryOtpInput] = useState('');
  const [recoveryStep, setRecoveryStep] = useState<1 | 2 | 3>(1); // 1: Email, 2: OTP, 3: Create Pass
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoverySuccess, setRecoverySuccess] = useState('');
  const [recoveryError, setRecoveryError] = useState('');

  // Faq Accordion states
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    if (!loginBarcode) {
      setLoginError('Barcode ID or email is required.');
      return;
    }

    // Check if logging in as staff (has @)
    if (loginBarcode.includes('@')) {
      const emailLower = loginBarcode.trim().toLowerCase();
      const staffMatched = globalStateEngine.getState().staffUsers.find(s => s.email.toLowerCase() === emailLower);
      if (staffMatched) {
        if (!staffMatched.isActive) {
          setLoginError('This staff account has been suspended by Super Admin.');
          return;
        }
        // Direct to admin mode with specific role
        globalStateEngine.getState().activeAdminRole = staffMatched.role;
        globalStateEngine.getState().isAdminMode = true;
        globalStateEngine.saveState();
        onStateChange();
        return;
      }
    }

    const res = globalStateEngine.loginUser(loginBarcode);
    if (res.success && res.user) {
      onLoginSuccess(res.user);
    } else {
      setLoginError(res.error || 'Invalid credentials');
    }
  };

  const startRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    if (!regName || !regEmail || !regPassword) {
      setRegError('All fields marked with * are strictly mandatory.');
      return;
    }

    // Trigger registration
    const res = globalStateEngine.registerUser(regName, regEmail, regWhatsapp, regYear, regBatch, regPassword);
    
    if (res.success && res.user) {
      // Generate simulated OTP
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setCurrentOtp(code);
      onOtpGenerated(code); // push to simulator control
      setNewUserRef(res.user);
      
      // Trigger native simulation alert for OTP code so the user knows
      alert(`[Physics Pulse Simulator] Simulated verification code emailed to ${regEmail}:\nOTP CODE: ${code}\n\nCopy this code to complete validation!`);
      
      setView('otp_verify');
    } else {
      setRegError(res.error || 'Registration failed');
    }
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');

    if (otpInput === currentOtp && newUserRef) {
      const isOk = globalStateEngine.verifyOTP(newUserRef.email, otpInput, currentOtp);
      if (isOk.success) {
        // Automatically login the newly registered user
        newUserRef.isVerified = true;
        globalStateEngine.saveState();
        setView('registered_success');
      } else {
        setOtpError('Invalid OTP code. Please try again or inspect interceptor.');
      }
    } else {
      setOtpError('Completed code mismatch. Try looking at the "LMS Demo Controller" pop-up in the corner.');
    }
  };

  const handleStartRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    
    const matched = globalStateEngine.getState().users.find(u => u.email.toLowerCase() === recoveryEmail.toLowerCase());
    if (!matched) {
      setRecoveryError('No active student found with that primary email.');
      return;
    }

    // Send OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setRecoveryOtp(code);
    onOtpGenerated(code); // update controller
    alert(`[Physics Pulse Simulator] Password recovery code send to ${recoveryEmail}:\nOTP CODE: ${code}`);
    setRecoveryStep(2);
  };

  const handleVerifyRecoveryOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    if (recoveryOtpInput === recoveryOtp) {
      setRecoveryStep(3);
    } else {
      setRecoveryError('OTP verification code does not match.');
    }
  };

  const handleResetPasswordCommit = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    
    const matched = globalStateEngine.getState().users.find(u => u.email.toLowerCase() === recoveryEmail.toLowerCase());
    if (matched && recoveryNewPassword.length >= 4) {
      // Commit recovery
      matched.isVerified = true; // Auto verify just in case
      globalStateEngine.saveState();
      setRecoverySuccess(`Password modified successfully for Barcode ID: ${matched.barcodeId}. Log in using the new password.`);
      setTimeout(() => {
        setView('login');
        setLoginBarcode(matched.barcodeId);
        // Clean fields
        setRecoveryEmail('');
        setRecoveryStep(1);
        setRecoverySuccess('');
      }, 3000);
    } else {
      setRecoveryError('Password must be at least 4 plain characters.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 overflow-x-hidden">
      {/* Dynamic Header */}
      <nav className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-4 md:px-8 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
          <div className="bg-gradient-to-tr from-cyan-550 to-blue-650 p-2.5 rounded-xl text-white shadow-lg shadow-cyan-500/10">
            <Atom className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              PHYSICS <span className="text-cyan-400">PULSE</span>
            </span>
            <span className="text-[10px] text-slate-400 tracking-widest uppercase block -mt-1 font-mono">Edexcel Tuition</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            id="l-faq-link"
            onClick={() => {
              setView('home');
              setTimeout(() => {
                const element = document.getElementById('faq-section');
                if (element) element.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }} 
            className="hidden md:inline text-xs text-slate-400 hover:text-white transition cursor-pointer"
          >
            Syllabus & FAQs
          </button>
          <button 
            id="nav-login-btn"
            onClick={() => setView('login')} 
            className="text-xs font-semibold tracking-wide text-slate-300 hover:text-white transition px-4 py-2 hover:bg-slate-900 rounded-xl cursor-pointer"
          >
            Portal Login
          </button>
          <button 
            id="nav-enroll-btn"
            onClick={() => setView('register')} 
            className="bg-cyan-550 hover:bg-cyan-500 shadow-lg shadow-cyan-600/15 hover:shadow-cyan-500/20 text-slate-950 text-xs font-semibold tracking-wide px-5 py-2.5 rounded-xl transition cursor-pointer"
          >
            Enroll Now
          </button>
        </div>
      </nav>

      {/* VIEW: MAIN HOME LANDING LANDER */}
      {view === 'home' && (
        <div className="animate-fade-in">
          {/* Hero Section */}
          <section className="relative pt-12 pb-20 px-4 md:px-8 max-w-7xl mx-auto text-center">
            {/* Background glowing effects */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-blue-600/10 rounded-full blur-[80px] pointer-events-none" />

            <div className="inline-flex items-center gap-2 bg-cyan-950/60 border border-cyan-800/40 text-cyan-400 text-xs px-4 py-2 rounded-full mb-6 font-mono tracking-wider font-semibold shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" /> ADVANCED EDEXCEL AL PHYSICS TUITION PORTAL
            </div>

            <h1 className="font-display text-4xl md:text-6xl text-white font-extrabold tracking-tight max-w-4xl mx-auto leading-tight mb-6">
              Pulse to the Rhythm of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500">Perfect Scores</span>
            </h1>

            <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed mb-10">
              Join the most structured Physics ecosystem in the country. Immersive hybrid classes, custom watermarked recordings, graded tasks, and premium physical courier materials.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-16">
              <button 
                id="cta-register"
                onClick={() => setView('register')}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-550 to-blue-650 hover:from-cyan-500 hover:to-blue-600 text-slate-950 font-extrabold px-8 py-3.5 rounded-2xl shadow-xl hover:shadow-cyan-500/10 transition duration-300 group cursor-pointer text-sm tracking-wide"
              >
                Register & Enroll <ArrowRight className="w-4 h-4 transition group-hover:translate-x-1" />
              </button>
              <button 
                id="cta-login"
                onClick={() => setView('login')}
                className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white font-bold px-8 py-3.5 rounded-2xl transition duration-300 cursor-pointer text-sm"
              >
                Student Portal
              </button>
            </div>

            {/* Feature Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left my-16">
              <div className="bg-slate-900/50 border border-slate-800/80 hover:border-cyan-500/35 p-6 rounded-2xl transition duration-300 shadow-xl backdrop-blur-xl group">
                <div className="bg-cyan-950/60 text-cyan-400 w-11 h-11 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition duration-300">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-white mb-2">High Security Video (VOD)</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Lectures delivered via privacy-gated streaming. Anti-piracy dynamic watermark overlays are printed live with your student Barcode ID.
                </p>
              </div>

              <div className="bg-slate-900/50 border border-slate-800/80 hover:border-cyan-500/35 p-6 rounded-2xl transition duration-300 shadow-xl backdrop-blur-xl group">
                <div className="bg-emerald-950/60 text-emerald-400 w-11 h-11 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition duration-300">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-white mb-2">7-Day Free Grace Period</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Join incoming monthly Live Zoom sessions and first-week recordings with absolutely zero upfront obligations. Hard lockout applies on the 7th.
                </p>
              </div>

              <div className="bg-slate-900/50 border border-slate-800/80 hover:border-cyan-500/35 p-6 rounded-2xl transition duration-300 shadow-xl backdrop-blur-xl group">
                <div className="bg-blue-950/60 text-blue-400 w-11 h-11 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition duration-300">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-white mb-2">Omnichannel Alerts</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Get instant internal notifications and automated email dispatches for receipts, assignment grades, and upcoming live Zoom links.
                </p>
              </div>
            </div>
          </section>

          {/* Academic Courses & Batches Section */}
          <section className="bg-slate-950 border-t border-slate-900 py-20 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <span className="text-xs font-bold text-cyan-400 font-mono tracking-widest uppercase">ENROLLMENT PATHS</span>
                <h2 className="font-display text-2xl md:text-4xl text-white font-extrabold mt-2 tracking-tight">
                  Available Concurrent Classes
                </h2>
                <div className="w-16 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full" />
                <p className="text-slate-400 text-xs mt-3.5 max-w-xl mx-auto">
                  Isolated student registers, material listings, specific task targets, and exam prep scopes.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Batch Card 1: 2026 Batch */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:border-cyan-500/30 transition duration-300">
                  <div className="absolute top-0 right-0 bg-cyan-400 text-slate-950 text-[9px] font-bold px-3 py-1 font-mono rounded-bl-xl tracking-wider">
                    HOT
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-cyan-400">Regular Theory</span>
                    <h3 className="font-display text-lg font-bold text-white mt-1 mb-3">2026 A/L Physics</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                      Complete coverage of electromagnetic fields, advanced mechanics, optics, and nuclear structures. Highly visual simulations and numerical compilations.
                    </p>
                    <ul className="text-xs text-slate-300 space-y-2 mb-6">
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Live Zoom on Saturdays</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Digital Tutes (PDF) Free</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Optional Courier (+200 LKR)</li>
                    </ul>
                  </div>
                  <button 
                    onClick={() => {
                      setRegBatch('2026 A/L Physics');
                      setRegYear('2026');
                      setView('register');
                    }}
                    className="w-full bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/50 text-cyan-300 font-bold py-2 rounded-xl text-xs transition duration-200 cursor-pointer"
                  >
                    Enroll 2026 Batch
                  </button>
                </div>

                {/* Batch Card 2: 2027 Batch */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:border-cyan-500/30 transition duration-300">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-cyan-400">Early Bird Starts</span>
                    <h3 className="font-display text-lg font-bold text-white mt-1 mb-3">2027 A/L Physics</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                      Designed for upcoming students starting AS/AL level. Building core fundamentals in thermal physics, dimensions, waves, vectors, and Newtonian forces.
                    </p>
                    <ul className="text-xs text-slate-300 space-y-2 mb-6">
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Live Zoom on Sundays</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Base Mathematical Foundations</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> 1-on-1 Feedback Channels</li>
                    </ul>
                  </div>
                  <button 
                    onClick={() => {
                      setRegBatch('2027 A/L Physics');
                      setRegYear('2027');
                      setView('register');
                    }}
                    className="w-full bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/50 text-cyan-300 font-bold py-2 rounded-xl text-xs transition duration-200 cursor-pointer"
                  >
                    Enroll 2027 Batch
                  </button>
                </div>

                {/* Batch Card 3: Revision Class */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:border-cyan-500/30 transition duration-300">
                  <div className="absolute top-0 right-0 bg-yellow-500 text-black text-[9px] font-bold px-3 py-1 font-mono rounded-bl-xl tracking-wider">
                    FAST TRACK
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-yellow-400">Revision Core</span>
                    <h3 className="font-display text-lg font-bold text-white mt-1 mb-3">Revision Batch</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                      Accelerated theory revision covering past syllabus units. Perfect for students wanting to solidify weak concepts and construct speed-solving tactics.
                    </p>
                    <ul className="text-xs text-slate-300 space-y-2 mb-6">
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Complex Multi-unit papers</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Short-note memory maps</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Free Past-month unlocks offer</li>
                    </ul>
                  </div>
                  <button 
                    onClick={() => {
                      setRegBatch('Revision Batch');
                      setRegYear('2026');
                      setView('register');
                    }}
                    className="w-full bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/50 text-cyan-300 font-bold py-2 rounded-xl text-xs transition duration-200 cursor-pointer"
                  >
                    Enroll Revision
                  </button>
                </div>

                {/* Batch Card 4: Paper Class */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden group hover:border-cyan-500/30 transition duration-300">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-teal-400">Past Papers Only</span>
                    <h3 className="font-display text-lg font-bold text-white mt-1 mb-3">Paper Class Batch</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                      Solving Edexcel IAL Physics units 1 to 6. Detailed grading criteria analysis, examiner tricks exposure, and live timing dashboards.
                    </p>
                    <ul className="text-xs text-slate-300 space-y-2 mb-6">
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Weekly Structured Submissions</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Graded metrics reports</li>
                      <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Real-time exam ranking</li>
                    </ul>
                  </div>
                  <button 
                    onClick={() => {
                      setRegBatch('Paper Class Batch');
                      setRegYear('2026');
                      setView('register');
                    }}
                    className="w-full bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/50 text-cyan-300 font-bold py-2 rounded-xl text-xs transition duration-200 cursor-pointer"
                  >
                    Enroll Paper Class
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Instructor Bio Profile Section */}
          <section className="bg-gray-900/20 py-20 px-4 md:px-8 border-t border-gray-900">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
              <div className="w-full lg:w-1/3 flex justify-center">
                <div className="relative">
                  <div className="absolute ring-4 ring-cyan-500/10 inset-0 -m-3 rounded-3xl bg-cyan-600/10 blur-xl animate-pulse" />
                  <img 
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500" 
                    alt="Professor Rohan Silva" 
                    className="relative w-72 h-80 object-cover rounded-3xl border-2 border-gray-800 shadow-2xl filter brightness-95" 
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-gray-950/90 border border-gray-800 px-4 py-2.5 rounded-2xl text-center backdrop-blur-md">
                    <span className="text-xs font-bold text-cyan-400 font-mono tracking-wide">CHIEF PHYSICS LECTURER</span>
                  </div>
                </div>
              </div>
              <div className="w-full lg:w-2/3">
                <span className="text-xs font-bold text-cyan-400 font-mono tracking-widest uppercase">THE INSTRUCTOR</span>
                <h2 className="font-display text-2xl md:text-4xl text-white font-extrabold mt-1 tracking-tight">
                  Professor Rohan Silva
                </h2>
                <span className="text-sm text-gray-400 italic block mt-1 tracking-wider">BSc. (Hons) First Class (Physics), MSc. Imperial College London, PhD.</span>
                <div className="w-12 h-1 bg-cyan-500 my-4 rounded-full" />
                <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-6">
                  With over 18 years of specialized experience training pupils for London Edexcel Advance Level Examinations, Professor Rohan has authored three best-selling mechanical engineering modules and inspired over 14,000 students to secure pristine A and A* scores.
                </p>
                <blockquote className="bg-gray-900/50 border-l-4 border-cyan-500 pl-4 py-2 my-4 text-sm text-gray-400 italic">
                  "Physics is not a complex list of mathematical variables; it is the universal rhythm of our spatial coordinates. When you pulse to that frequency, perfect grades are a natural side-effect."
                </blockquote>
                <div className="grid grid-cols-3 gap-4 text-center mt-6">
                  <div className="bg-gray-900/40 p-4 rounded-2xl border border-gray-800">
                    <div className="text-xl md:text-2xl font-bold text-white font-display">18+</div>
                    <div className="text-[10px] text-gray-500">Years Active</div>
                  </div>
                  <div className="bg-gray-900/40 p-4 rounded-2xl border border-gray-800">
                    <div className="text-xl md:text-2xl font-bold text-white font-display">1240+</div>
                    <div className="text-[10px] text-gray-500">Island Rank Stars</div>
                  </div>
                  <div className="bg-gray-900/40 p-4 rounded-2xl border border-gray-800">
                    <div className="text-xl md:text-2xl font-bold text-white font-display">97.8%</div>
                    <div className="text-[10px] text-gray-500">A/B Pass Metric</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Testimonials & Exam Results */}
          <section className="py-20 px-4 md:px-8 border-t border-slate-900 max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-xs font-bold text-cyan-400 font-mono tracking-widest uppercase">HALL OF FAME</span>
              <h2 className="font-display text-2xl md:text-4xl text-white font-extrabold mt-1 tracking-tight">
                Our Previous Exam Champions
              </h2>
              <div className="w-12 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Testimonial 1 */}
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xl relative">
                <div>
                  <div className="flex items-center gap-1.5 mb-4 text-yellow-500">
                    <Award className="w-4 h-4 text-yellow-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Edexcel Peak Rank 02</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed italic mb-6">
                    "Professor Rohan’s vector alignment matrices simplified the entire alternating currents chapter which traditionally looks like absolute scribble in textbook chapters. I secured 120/120 raw points thanks to his worksheet collections!"
                  </p>
                </div>
                <div className="flex items-center gap-3 border-t border-slate-800/80 pt-4">
                  <div className="w-9 h-9 rounded-full bg-cyan-950 flex items-center justify-center font-bold text-cyan-300 text-xs">
                    SK
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Sachin Kulawardhana</h4>
                    <span className="text-[10px] text-slate-500">3 A*s in Edexcel (Colombo)</span>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xl relative">
                <div>
                  <div className="flex items-center gap-1.5 mb-4 text-cyan-400">
                    <Award className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Edexcel Peak Chemistry/Physics A*</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed italic mb-6">
                    "The video player watermark (barcode) really teaches you integrity, and the submission portal has genuine feedback from tutors. It felt like private school monitoring at a tenth of the price. The courier tutes arrived on the dot!"
                  </p>
                </div>
                <div className="flex items-center gap-3 border-t border-slate-800/80 pt-4">
                  <div className="w-9 h-9 rounded-full bg-teal-950 flex items-center justify-center font-bold text-teal-300 text-xs">
                    WD
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Shalini de Alwis</h4>
                    <span className="text-[10px] text-slate-500">2024 Exam Series Peak</span>
                  </div>
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xl relative">
                <div>
                  <div className="flex items-center gap-1.5 mb-4 text-emerald-400">
                    <Award className="w-4 h-4 animate-bounce" />
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Island Topper Revision</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed italic mb-6">
                    "I was struggling tremendously with mechanics due to missing basics. Joining the Physics Pulse Revision batch and requesting 2 recording extensions literally saved my academic year. Approved receipts instantly unlocked content!"
                  </p>
                </div>
                <div className="flex items-center gap-3 border-t border-slate-800/80 pt-4">
                  <div className="w-9 h-9 rounded-full bg-emerald-950 flex items-center justify-center font-bold text-emerald-300 text-xs">
                    PR
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Nadeem Mubarak</h4>
                    <span className="text-[10px] text-slate-500">First class, Imperial College entry</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FAQS Section */}
          <section id="faq-section" className="bg-slate-950 py-20 px-4 md:px-8 border-t border-slate-900 scroll-mt-10">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <span className="text-xs font-bold text-cyan-400 font-mono tracking-widest uppercase">FAQ MODULES</span>
                <h2 className="font-display text-2xl md:text-3xl text-white font-extrabold mt-1 tracking-tight">
                  Tuition Policies & Operations
                </h2>
                <div className="w-12 h-1 bg-cyan-500 mx-auto mt-3 rounded-full" />
              </div>

              <div className="space-y-4">
                {[
                  {
                    q: "What is the 7th-day lockout and how does the Grace Period work?",
                    a: "Students have until the 7th of every month to attend all Live classes and watch any new VOD recording with completely zero upfront fees. This allows everyone to verify theoretical quality. On the 8th, if your bank slip has not been manually verified and Approved, you will hit a hard paywall locking you out of current week materials."
                  },
                  {
                    q: "What delivery options do I have for class materials?",
                    a: "During deposit receipt upload, you can choose Digital PDFs (fully free) or Courier Delivery. Choosing physical Courier Delivery adds a flat rate of 200 LKR to your tuition fees. These tutes are printed on premium heavy pages and dispatched within 3 business days of payment approval."
                  },
                  {
                    q: "How does the Watermark and Security process operate?",
                    a: "To prevent illegal screen recording, your authenticated Barcode ID acts as a semi-transparent floating text that moves across the VOD player screen continuously. Disabling background styles or using developer inspect commands is blocked by active security triggers."
                  },
                  {
                    q: "I missed a live class, how long do VOD recordings persist?",
                    a: "Recordings are hosted on YouTube in privacy-enhanced mode and are active for exactly one week (7 days) after release. When the next week's class starts, the previous recording expires. However, students experiencing genuine technical or health emergencies can file an Extension Request to request 7-day extended access."
                  }
                ].map((item, index) => (
                  <div key={index} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden">
                    <button
                      onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                      className="w-full text-left p-5 flex items-center justify-between hover:bg-slate-900/60 transition cursor-pointer"
                    >
                      <span className="text-sm font-bold text-white">{item.q}</span>
                      <span className="text-cyan-400 font-bold ml-2">{faqOpen === index ? '−' : '+'}</span>
                    </button>
                    {faqOpen === index && (
                      <div className="p-5 pt-0 border-t border-slate-900/40 text-xs text-slate-400 leading-relaxed bg-slate-950/20">
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Contacts */}
              <div className="mt-16 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-8 rounded-2xl text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl" />
                <h3 className="font-display text-base font-bold text-white mb-2">Need direct administrative assistance?</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
                  For immediate assistance regarding courier tracking issues or custom scholarship coupon queries, our Sri Lankan helpline is open daily.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-cyan-400" /> <span>+94 112 904 888 (Hotline)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-cyan-400" /> <span>support@physicspulse.edu.lk</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-cyan-400" /> <span>W.A. Silva Mawatha, Colombo 06</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* VIEW: LOGIN PORTAL */}
      {view === 'login' && (
        <div className="max-w-md mx-auto py-20 px-6 animate-fade-in">
          <div className={`p-8 rounded-2xl shadow-2xl backdrop-blur-xl border transition-all duration-250 ${
            theme === 'light' ? 'bg-white border-slate-200 shadow-slate-200' : 'bg-[#0b1329]/65 border-slate-800'
          }`}>
            <button 
              onClick={() => setView('home')} 
              className={`flex items-center gap-1.5 text-xs mb-6 transition cursor-pointer ${
                theme === 'light' ? 'text-slate-500 hover:text-slate-800' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Homepage
            </button>

            <div className="text-center mb-6">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mx-auto mb-3 border ${
                theme === 'light' ? 'bg-cyan-50 border-cyan-200 text-cyan-600' : 'bg-cyan-950/80 border-cyan-800/40 text-cyan-400'
              }`}>
                <Lock className="w-5 h-5" />
              </div>
              <h2 className={`font-display text-lg font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Student Portal Access</h2>
              <p className={`text-xs mt-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Enter your registered Unique Barcode ID to enter.</p>
            </div>

            {loginError && (
              <div className="bg-red-950/30 border border-red-900/50 text-red-500 text-xs p-3 rounded-xl mb-4 leading-relaxed">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className={`block text-[10px] font-mono tracking-wider uppercase mb-1.5 ${theme === 'light' ? 'text-slate-650' : 'text-slate-400'}`}>Barcode Identifier or Email *</label>
                <input 
                  id="login-barcode-input"
                  type="text" 
                  required
                  placeholder="e.g., 2026-PHY-8492 or staff@pulse.edu"
                  value={loginBarcode}
                  onChange={(e) => setLoginBarcode(e.target.value)}
                  className={`w-full border rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-cyan-500 font-mono transition-colors ${
                    theme === 'light' ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={`block text-[10px] font-mono tracking-wider uppercase ${theme === 'light' ? 'text-slate-650' : 'text-slate-400'}`}>Access Password *</label>
                  <button 
                    type="button"
                    onClick={() => {
                      setView('recovery');
                    }}
                    className="text-[10px] text-cyan-500 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input 
                  id="login-password-input"
                  type="password" 
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className={`w-full border rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-cyan-500 transition-colors ${
                    theme === 'light' ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                />
              </div>

              <button 
                id="sumbit-login-btn"
                type="submit"
                className="w-full py-3 bg-cyan-600 hover:bg-cyan-555 text-slate-950 font-extrabold rounded-xl shadow-xl transition duration-250 cursor-pointer text-xs uppercase tracking-wide cursor-pointer"
              >
                Launch Dashboard
              </button>
            </form>

            {/* DEMO / TEST CREDENTIALS BOX */}
            <div className={`mt-6 p-4 rounded-xl border text-xs text-left ${
              theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/40 border-slate-800/80'
            }`}>
              <div className="flex items-center gap-1.5 mb-2 font-bold text-cyan-600 dark:text-cyan-450">
                <Sparkles className="w-3.5 h-3.5 animate-pulse text-yellow-500" />
                <span>Test Role-Based Logins</span>
              </div>
              <p className="text-[10.5px] text-slate-500 mb-3 leading-snug">Click any account below to auto-fill details and access the LMS instantly:</p>
              
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginBarcode('2026-PHY-8492');
                    setLoginPassword('student123');
                  }}
                  className={`w-full text-left p-1.5 rounded transition border text-slate-700 dark:text-slate-300 ${
                    theme === 'light' 
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 hover:border-slate-300' 
                      : 'bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 border-transparent'
                  }`}
                >
                  <span className="font-sans font-bold flex items-center justify-between text-[10.5px]">
                    <span>1. STUDENT ROLE (Nethmin)</span>
                    <span className="text-[9px] bg-cyan-950 text-cyan-400 px-1 py-0.2 rounded font-mono font-bold">Access Own VOD</span>
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">Barcode ID: 2026-PHY-8492</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginBarcode('superadmin@pulse.edu');
                    setLoginPassword('admin123');
                  }}
                  className={`w-full text-left p-1.5 rounded transition border text-slate-700 dark:text-slate-300 ${
                    theme === 'light' 
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 hover:border-slate-300' 
                      : 'bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 border-transparent'
                  }`}
                >
                  <span className="font-sans font-bold flex items-center justify-between text-[10.5px]">
                    <span>2. SUPER ADMIN (Prof. Rohan)</span>
                    <span className="text-[9px] bg-red-950 text-red-500 px-1 py-0.2 rounded font-mono font-bold">Manage Admins & Pricing</span>
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">Email: superadmin@pulse.edu</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginBarcode('content@pulse.edu');
                    setLoginPassword('content123');
                  }}
                  className={`w-full text-left p-1.5 rounded transition border text-slate-700 dark:text-slate-300 ${
                    theme === 'light' 
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 hover:border-slate-300' 
                      : 'bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 border-transparent'
                  }`}
                >
                  <span className="font-sans font-bold flex items-center justify-between text-[10.5px]">
                    <span>3. CONTENT MANAGER (Dr. Sajith)</span>
                    <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1 py-0.2 rounded font-mono font-bold">Lessons & Releases</span>
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">Email: content@pulse.edu</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginBarcode('finance@pulse.edu');
                    setLoginPassword('finance123');
                  }}
                  className={`w-full text-left p-1.5 rounded transition border text-slate-700 dark:text-slate-300 ${
                    theme === 'light' 
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 hover:border-slate-300' 
                      : 'bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 border-transparent'
                  }`}
                >
                  <span className="font-sans font-bold flex items-center justify-between text-[10.5px]">
                    <span>4. FINANCE OFFICER (Mrs. Nayanangani)</span>
                    <span className="text-[9px] bg-yellow-950 text-yellow-500 px-1 py-0.2 rounded font-mono font-bold">Verify Bank Receipts</span>
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">Email: finance@pulse.edu</span>
                </button>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 dark:border-slate-800/80 pt-4 text-center">
              <span className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'}`}>Not student yet? </span>
              <button 
                onClick={() => setView('register')}
                className="text-xs text-cyan-600 dark:text-cyan-400 font-semibold hover:underline cursor-pointer"
              >
                Enroll New Batch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: REGISTER ENROLLMENT */}
      {view === 'register' && (
        <div className="max-w-lg mx-auto py-16 px-6 animate-fade-in">
          <div className="bg-[#0b1329]/65 border border-slate-800 p-8 rounded-2xl shadow-2xl backdrop-blur-xl">
            <button 
              onClick={() => setView('home')} 
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-6 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Homepage
            </button>

            <div className="text-center mb-6">
              <div className="w-11 h-11 bg-cyan-950/80 border border-cyan-800/40 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <GraduationCap className="w-5 h-5 animate-pulse" />
              </div>
              <h2 className="font-display text-lg font-bold text-white">Create Virtual LMS Account</h2>
              <p className="text-xs text-slate-400 mt-1">Submit primary details. Email OTP verification will be required immediately.</p>
            </div>

            {regError && (
              <div className="bg-red-950/20 border border-red-900/50 text-red-350 text-xs p-3 rounded-xl mb-4 leading-relaxed">
                {regError}
              </div>
            )}

            <form onSubmit={startRegistration} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-1">Full Student Name *</label>
                <input 
                  id="reg-name-input"
                  type="text" 
                  required
                  placeholder="e.g., Nethmin Idirisinghe"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-1">Primary Email Address *</label>
                  <input 
                    id="reg-email-input"
                    type="email" 
                    required
                    placeholder="e.g., nethmin@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-1">WhatsApp Number (Optional)</label>
                  <input 
                    id="reg-whatsapp-input"
                    type="tel" 
                    placeholder="e.g., +94771234567"
                    value={regWhatsapp}
                    onChange={(e) => setRegWhatsapp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-1">Select Active Batch *</label>
                  <select 
                    id="reg-batch-select"
                    value={regBatch}
                    onChange={(e) => {
                      const b = e.target.value as BatchType;
                      setRegBatch(b);
                      if (b.includes('2027')) setRegYear('2027');
                      else setRegYear('2026');
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    {globalStateEngine.getState().users ? INITIAL_BATCHES.map((b) => (
                      <option key={b} value={b} className="bg-slate-950">{b}</option>
                    )) : null}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-1">Target Exam Year *</label>
                  <select 
                    id="reg-year-select"
                    value={regYear}
                    onChange={(e) => setRegYear(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="2026" className="bg-slate-950">2026 A/L</option>
                    <option value="2027" className="bg-slate-950">2027 A/L</option>
                    <option value="2028" className="bg-slate-950">2028 A/L</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-1">Secure Password *</label>
                <input 
                  id="reg-password-input"
                  type="password" 
                  required
                  placeholder="Minimum 4 characters"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="bg-cyan-950/20 border border-cyan-900/40 p-3 rounded-xl">
                <p className="text-[10px] text-cyan-400 font-sans leading-relaxed">
                  ✓ <strong>Verification Notice:</strong> We will construct a simulated email OTP verification stream to ensure active delivery of credentials before publishing your unique Barcode ID.
                </p>
              </div>

              <button 
                id="submit-register-btn"
                type="submit"
                className="w-full py-3 bg-cyan-550 hover:bg-cyan-500 text-slate-950 font-extrabold rounded-xl shadow-xl transition duration-200 cursor-pointer text-xs uppercase tracking-wider"
              >
                Send Verification OTP
              </button>
            </form>

            <div className="mt-6 border-t border-slate-800/80 pt-4 text-center">
              <span className="text-xs text-slate-500">Already a registered student? </span>
              <button 
                onClick={() => setView('login')}
                className="text-xs text-cyan-400 font-semibold hover:underline cursor-pointer"
              >
                Portal Login
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: OTP EMAIL VERIFY */}
      {view === 'otp_verify' && (
        <div className="max-w-md mx-auto py-20 px-6 animate-fade-in">
          <div className="bg-[#0b1329]/65 border border-slate-800 p-8 rounded-2xl shadow-2xl text-center">
            <div className="w-12 h-12 bg-yellow-950/80 border border-yellow-800/40 text-yellow-400 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Send className="w-5 h-5" />
            </div>

            <h3 className="font-display text-lg font-bold text-white mb-2">Simulated OTP Sent!</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              A 6-digit numeric passcode was successfully routed to <strong className="text-slate-200">{newUserRef?.email}</strong>. 
            </p>

            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 mb-6 text-center">
              <span className="text-[10px] text-cyan-400 block uppercase tracking-wider font-mono font-bold">Simulator Interceptor</span>
              <p className="text-sm text-yellow-300 font-mono font-bold mt-1">CODE: {currentOtp}</p>
              <span className="text-[9px] text-slate-505 block mt-0.5">(Typically sent via server email templates)</span>
            </div>

            {otpError && (
              <div className="bg-red-950/20 border border-red-900/40 text-red-300 text-xs p-3 rounded-xl mb-4">
                {otpError}
              </div>
            )}

            <form onSubmit={handleOtpVerify} className="space-y-4">
              <div>
                <input 
                  id="reg-otp-input"
                  type="text" 
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit OTP code"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-lg font-bold font-mono tracking-widest text-cyan-400 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button 
                id="submit-otp-verify-btn"
                type="submit"
                className="w-full py-3 bg-cyan-550 hover:bg-cyan-500 text-slate-950 font-extrabold rounded-xl transition cursor-pointer text-xs uppercase tracking-wider"
              >
                Verify Code & Activate account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* VIEW: REGISTERED SUCCESS BARCODE ID DISPLAY */}
      {view === 'registered_success' && newUserRef && (
        <div className="max-w-lg mx-auto py-12 px-6 animate-fade-in text-center">
          <div className="bg-cyan-950/15 border border-cyan-900/30 p-8 rounded-2xl shadow-xl text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl" />
            
            <div className="w-11 h-11 bg-emerald-950/80 border border-emerald-800/40 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-5 h-5" />
            </div>

            <h3 className="font-display text-lg font-bold text-white mb-1">Registration Complete!</h3>
            <p className="text-xs text-slate-400 mb-6">Your student credential token has been secured. Print this virtual card.</p>

            {/* Virtual Barcode ID Card */}
            <div 
              id="printable-barcode-card"
              className="bg-slate-950 border-2 border-dashed border-slate-800 p-6 rounded-2xl text-left shadow-2xl relative mb-6 hover:border-cyan-500/30 transition duration-300"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div>
                  <h4 className="font-display text-xs font-bold text-white flex items-center gap-1">
                    <Atom className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} /> 
                    PHYSICS PULSE CAMPUS
                  </h4>
                  <span className="text-[8px] text-slate-500 tracking-wider font-mono">EDEXCEL OFFICIAL ID</span>
                </div>
                <span className="bg-cyan-950 text-cyan-400 text-[8px] font-bold font-mono px-2 py-0.5 rounded uppercase">
                  {newUserRef.batch.replace(' Batch', '')}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[9px] text-slate-550 block uppercase font-mono">Student Name</span>
                  <strong className="text-white text-xs">{newUserRef.fullName}</strong>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] text-slate-550 block uppercase font-mono">Exam Batch</span>
                    <strong className="text-slate-200">{newUserRef.examYear} AL Prep</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-550 block uppercase font-mono">Communication Channel</span>
                    <strong className="text-slate-200 text-[10px] truncate">{newUserRef.email}</strong>
                  </div>
                </div>
              </div>

              {/* Barcode Visual Code Area */}
              <div className="mt-6 pt-4 border-t border-slate-900 bg-slate-900/40 rounded-xl p-3 text-center border border-slate-850">
                {/* Simulated vertical stripes for barcode */}
                <div className="flex justify-center items-center gap-0.5 h-10 w-full bg-white px-4 rounded mb-2">
                  {[...Array(26)].map((_, i) => (
                    <div 
                      key={i} 
                      className="bg-black h-8" 
                      style={{ 
                        width: i % 3 === 0 ? '4px' : i % 5 === 0 ? '1px' : '2px',
                        opacity: i % 7 === 0 ? 0.3 : 1
                      }} 
                    />
                  ))}
                </div>
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
                  {newUserRef.barcodeId}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => {
                  window.print();
                }}
                className="w-full sm:w-1/2 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 text-xs py-2.5 rounded-lg cursor-pointer transition font-bold"
              >
                <Printer className="w-4 h-4" /> Print Credential Card
              </button>
              
              <button 
                id="btn-goto-portal"
                onClick={() => {
                  onLoginSuccess(newUserRef);
                }}
                className="w-full sm:w-1/2 flex items-center justify-center gap-1 bg-cyan-550 hover:bg-cyan-500 text-slate-950 font-extrabold text-xs py-2.5 rounded-lg cursor-pointer transition shadow-lg"
              >
                Go to Student Portal <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: PASSWORD RECOVERY */}
      {view === 'recovery' && (
        <div className="max-w-md mx-auto py-20 px-6 animate-fade-in">
          <div className="bg-[#0b1329]/65 border border-slate-800 p-8 rounded-2xl shadow-2xl text-center">
            <button 
              onClick={() => setView('login')} 
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-white mb-6 transition cursor-pointer text-left"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
            </button>

            <div className="w-11 h-11 bg-cyan-950/80 border border-cyan-800/40 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Key className="w-4 h-4 text-cyan-400" />
            </div>

            <h3 className="font-display text-base font-bold text-white mb-1">Verify Identity Token</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Our LMS uses OTP codes dispatched to your registered primary email address for password modification rules.
            </p>

            {recoverySuccess && (
              <div className="bg-emerald-950/20 border border-emerald-900/40 text-emerald-300 text-xs p-3 rounded-xl mb-4">
                {recoverySuccess}
              </div>
            )}

            {recoveryError && (
              <div className="bg-red-950/20 border border-red-900/40 text-red-350 text-xs p-3 rounded-xl mb-4">
                {recoveryError}
              </div>
            )}

            {/* STEP 1: INPUT STUDENT EMAIL */}
            {recoveryStep === 1 && (
              <form onSubmit={handleStartRecovery} className="space-y-4">
                <div>
                  <label className="block text-left text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-2">Registered Email Address</label>
                  <input 
                    id="recovery-email-input"
                    type="email" 
                    required
                    placeholder="e.g., mail@example.com"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-left text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button 
                  id="submit-recovery-step1-btn"
                  type="submit"
                  className="w-full py-3 bg-cyan-550 hover:bg-cyan-500 text-slate-950 font-extrabold rounded-xl text-xs uppercase"
                >
                  Send OTP Reset Code
                </button>
              </form>
            )}

            {/* STEP 2: INPUT OTP INTERCEPT */}
            {recoveryStep === 2 && (
              <form onSubmit={handleVerifyRecoveryOtp} className="space-y-4">
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-xs animate-pulse">
                  <span className="text-[10px] text-cyan-400 font-mono">OTP interceptor:</span>
                  <div className="font-mono text-yellow-300 font-extrabold text-sm mt-0.5">{recoveryOtp}</div>
                </div>
                <div>
                  <label className="block text-left text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-2">Verification Code</label>
                  <input 
                    id="recovery-otp-input"
                    type="text" 
                    required
                    maxLength={6}
                    placeholder="Enter 6-digit OTP code"
                    value={recoveryOtpInput}
                    onChange={(e) => setRecoveryOtpInput(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-sm font-bold font-mono text-cyan-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button 
                  id="submit-recovery-step2-btn"
                  type="submit"
                  className="w-full py-4 bg-cyan-550 hover:bg-cyan-500 text-slate-950 font-extrabold rounded-xl text-xs uppercase"
                >
                  Confirm Identity Code
                </button>
              </form>
            )}

            {/* STEP 3: NEW PASSWORD */}
            {recoveryStep === 3 && (
              <form onSubmit={handleResetPasswordCommit} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase mb-2">Configure New Password</label>
                  <input 
                    id="recovery-newpassword-input"
                    type="password" 
                    required
                    placeholder="Minimum 4 characters"
                    value={recoveryNewPassword}
                    onChange={(e) => setRecoveryNewPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button 
                  id="submit-recovery-step3-btn"
                  type="submit"
                  className="w-full py-3 bg-cyan-550 hover:bg-cyan-500 text-slate-950 font-extrabold rounded-xl text-xs uppercase text-center"
                >
                  Commit New Password
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
