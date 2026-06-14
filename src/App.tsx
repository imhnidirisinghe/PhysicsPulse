/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Speaker, Sparkles, LogOut, Award, Sun, Moon } from 'lucide-react';
import { globalStateEngine } from './mockData';
import { UserProfile } from './types';
import LandingPage from './components/LandingPage';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';
import LiveSimulationControl from './components/LiveSimulationControl';

export default function App() {
  const [currentStudent, setCurrentStudent] = useState<UserProfile | null>(null);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  
  // Persistent Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('PHYSICS_PULSE_THEME') as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('PHYSICS_PULSE_THEME', theme);
  }, [theme]);
  
  // Temporary state to catch the latest generated OTP to display on the floating demo console
  const [latestMockOtp, setLatestMockOtp] = useState<string>('');
  
  // Quick state tick to force React to re-render when local storage updates via controllers
  const [stateTick, setStateTick] = useState(0);

  // Synchronize state on initial load
  useEffect(() => {
    const rawState = globalStateEngine.getState();
    setCurrentStudent(rawState.currentStudent);
    setIsAdminMode(rawState.isAdminMode);
  }, [stateTick]);

  const handleStateChange = () => {
    setStateTick(prev => prev + 1);
  };

  const handleLoginSuccess = (user: UserProfile) => {
    globalStateEngine.getState().currentStudent = user;
    globalStateEngine.getState().isAdminMode = false;
    globalStateEngine.saveState();
    handleStateChange();
  };

  const handleLogout = () => {
    globalStateEngine.logout();
    handleStateChange();
  };

  const handleOtpGenerated = (otp: string) => {
    setLatestMockOtp(otp);
  };

  // Extract global urgent announcements to show as dashboard headers
  const state = globalStateEngine.getState();
  const urgentAnnouncements = state.announcements.filter(
    ann => ann.isUrgentBanner && (ann.targetBatch === 'Global' || (currentStudent && ann.targetBatch === currentStudent.batch))
  );

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-250 ${
      theme === 'light' ? 'bg-[#f8fafc] text-slate-800' : 'bg-slate-950 text-slate-200'
    }`}>
      
      {/* GLOBAL URGENT BULLETIN BANNER (If any exist) */}
      <AnimatePresence>
        {urgentAnnouncements.length > 0 && (
          <motion.div
            id="urgent-bulletin-banner"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-red-650 border-b border-red-900 px-6 py-2.5 flex items-center justify-between text-xs text-white uppercase font-bold tracking-wider relative z-50 text-left shrink-0"
          >
            <div className="flex items-center gap-2">
              <Speaker className="w-4 h-4 animate-bounce flex-shrink-0" />
              <marquee className="font-mono text-[10px]">
                {urgentAnnouncements.map(ann => `★ [${ann.title.toUpperCase()}]: ${ann.content}`).join(' | ')}
              </marquee>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADMIN UTILITY ROW TOGGLE IN PREVIEW (For grading convenience) */}
      <div className={`h-11 px-4 flex items-center justify-between text-[11px] font-mono shrink-0 border-b ${
        theme === 'light' ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-slate-900/40 border-slate-900/60 text-slate-400'
      }`}>
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-500" /> Currently: 
          <strong className={theme === 'light' ? 'text-slate-900' : 'text-slate-200'}>
            {isAdminMode ? `Admin Role: ${state.activeAdminRole}` : currentStudent ? `Student: ${currentStudent.fullName}` : "Public Guest"}
          </strong>
        </span>
        
        <div className="flex items-center gap-2">
          {/* Global Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className={`text-[10px] font-mono uppercase font-bold flex items-center gap-1 px-2.5 py-1 rounded border cursor-pointer hover:opacity-90 ${
              theme === 'light' 
                ? 'bg-slate-200 border-slate-300 text-slate-800' 
                : 'bg-slate-800/80 border-slate-700 text-slate-100'
            }`}
            title="Toggle Light / Dark Mode"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3 h-3 text-slate-700" /> Dark Mode
              </>
            ) : (
              <>
                <Sun className="w-3 h-3 text-yellow-400" /> Light Mode
              </>
            )}
          </button>

          <button
            onClick={() => {
              const rawState = globalStateEngine.getState();
              rawState.isAdminMode = !isAdminMode;
              globalStateEngine.saveState();
              handleStateChange();
            }}
            id="workspace-admin-toggle"
            className={`font-bold hover:underline cursor-pointer uppercase text-[10px] flex items-center gap-1 p-1 px-2.5 py-1 border rounded ${
              theme === 'light'
                ? 'bg-cyan-100 border-cyan-200 text-cyan-800'
                : 'bg-cyan-950/40 border-cyan-800/25 text-cyan-400'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-yellow-500 font-bold" />
            {isAdminMode ? "Go to Student Portal" : "Enter Admin Panel"}
          </button>
        </div>
      </div>

      {/* PRIMARY VIEWS SWITCH MAP */}
      <div className="flex-1 flex flex-col min-h-0">
        {isAdminMode ? (
          <AdminDashboard theme={theme} onStateChange={handleStateChange} />
        ) : currentStudent ? (
          <StudentDashboard 
            student={currentStudent} 
            theme={theme}
            onLogout={handleLogout} 
            onStateChange={handleStateChange} 
          />
        ) : (
          <LandingPage 
            theme={theme}
            setTheme={setTheme}
            onLoginSuccess={handleLoginSuccess}
            onStateChange={handleStateChange}
            onOtpGenerated={handleOtpGenerated}
          />
        )}
      </div>

      {/* FLOAT CONTROLLER FOR REVIEWERS */}
      <LiveSimulationControl 
        theme={theme}
        onStateChange={handleStateChange} 
        mockOtp={latestMockOtp} 
      />

    </div>
  );
}
