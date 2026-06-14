/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  BookOpen, Video, FileText, Calendar, Compass, 
  Search, Bell, User, LogOut, Upload, CheckCircle2, 
  AlertCircle, Clock, ShoppingCart, HelpCircle, ArrowRight,
  ShieldAlert, Send, Bookmark, CreditCard, Sparkles, Sliders, Check, Printer
} from 'lucide-react';
import { globalStateEngine, getVODsForBatch, getPDFsForBatch, INITIAL_LIVE_SESSIONS, INITIAL_ASSIGNMENTS } from '../mockData';
import { UserProfile, PDFMaterial, VideoContent, Assignment, AssignmentSubmission, PaymentWorkflowStatus, PaymentReceipt } from '../types';

interface StudentDashboardProps {
  theme: 'light' | 'dark';
  student: UserProfile;
  onLogout: () => void;
  onStateChange: () => void;
}

export default function StudentDashboard({ theme, student, onLogout, onStateChange }: StudentDashboardProps) {
  const state = globalStateEngine.getState();
  const [activeTab, setActiveTab] = useState<'home' | 'assignments' | 'store' | 'profile'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(2); // Default week 2 expanded

  // Drag and drop states for payment upload
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<'idle' | 'success'>('idle');
  const [receiptDelivery, setReceiptDelivery] = useState<'Digital PDF' | 'Courier Delivery'>('Digital PDF');

  // Drag and drop states for assignment
  const [asgDragActive, setAsgDragActive] = useState<{ [key: string]: boolean }>({});
  const [asgUploadState, setAsgUploadState] = useState<{ [key: string]: 'idle' | 'success' }>({});
  const [asgFileSelected, setAsgFileSelected] = useState<{ [key: string]: string }>({});

  // Extension request modals
  const [extensionRequestingVod, setExtensionRequestingVod] = useState<VideoContent | null>(null);
  const [extensionReason, setExtensionReason] = useState('');

  // Store purchase past lesson modal
  const [purchasingMonth, setPurchasingMonth] = useState<string | null>(null);

  // File Input References
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse resources
  const originalVODs = getVODsForBatch(student.batch);
  const originalPDFs = getPDFsForBatch(student.batch);

  // Evaluate current payment month status
  const currentMonthName = state.activeMonthName;
  const paymentReceipt = state.payments.find(p => p.studentBarcodeId === student.barcodeId && p.month === currentMonthName);
  const paymentStatus: PaymentWorkflowStatus = paymentReceipt ? paymentReceipt.status : 'Unpaid';

  // Day is fetched from mockState
  const currentDay = state.simulatedCurrentDay;
  const isGraceActive = currentDay <= 7;
  const isLockedOut = !isGraceActive && (paymentStatus === 'Unpaid' || paymentStatus === 'Rejected' || paymentStatus === 'Expired');

  // User notifications
  const myNotifications = state.notifications.filter(n => n.studentBarcodeId === student.barcodeId);
  const unreadNotifsCount = myNotifications.filter(n => !n.read).length;

  // Search filter implementation
  const filterBySearch = <T extends { title: string }>(items: T[]): T[] => {
    if (!searchQuery) return items;
    return items.filter(i => i.title.toLowerCase().includes(searchQuery.toLowerCase()));
  };

  const visibleVODs = filterBySearch(originalVODs).map(vod => {
    // Check if extension was approved
    const extApproved = state.extensionRequests.some(
      r => r.studentBarcodeId === student.barcodeId && r.recordingId === vod.id && r.status === 'Approved'
    );
    // If extension approved, force not expired
    const isExpired = extApproved ? false : vod.isExpired;
    return { ...vod, isExpired, isExtended: extApproved };
  });

  const visiblePDFs = filterBySearch(originalPDFs);

  // Calculate prices based on scholarship
  const getCalculatedPrice = (): { base: number; total: number; discountText: string } => {
    let base = 3000;
    let discountText = 'Digital Standard Rate';
    if (student.scholarshipType === 'Full') {
      base = 0;
      discountText = '100% Full Academic Scholarship Applied';
    } else if (student.scholarshipType === '50% Discount') {
      base = 1500;
      discountText = '50% Medium-Tier Scholarship Applied';
    } else if (student.scholarshipType === '25% Discount') {
      base = 2250;
      discountText = '25% Base-Tier Scholarship Applied';
    }

    const total = base + (receiptDelivery === 'Courier Delivery' ? 200 : 0);
    return { base, total, discountText };
  };

  const { base: basePrice, total: totalPrice, discountText } = getCalculatedPrice();

  // Drag and drop payment handles
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      // Simulate successful upload file
      setUploadProgress('success');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadProgress('success');
    }
  };

  // Submit Receipt Slip
  const handleReceiptSubmit = () => {
    globalStateEngine.submitPayment(
      student.barcodeId,
      totalPrice,
      receiptDelivery === 'Courier Delivery',
      'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500' // Mock uploaded receipt image link
    );
    setUploadProgress('idle');
    onStateChange();
  };

  // Assignment upload drag and drop
  const handleAsgDrag = (e: React.DragEvent, asgId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setAsgDragActive(prev => ({ ...prev, [asgId]: true }));
    } else if (e.type === "dragleave") {
      setAsgDragActive(prev => ({ ...prev, [asgId]: false }));
    }
  };

  const handleAsgDrop = (e: React.DragEvent, asgId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setAsgDragActive(prev => ({ ...prev, [asgId]: false }));

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setAsgFileSelected(prev => ({ ...prev, [asgId]: file.name }));
      setAsgUploadState(prev => ({ ...prev, [asgId]: 'success' }));
    }
  };

  const handleAsgFileSelect = (e: React.ChangeEvent<HTMLInputElement>, asgId: string) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAsgFileSelected(prev => ({ ...prev, [asgId]: file.name }));
      setAsgUploadState(prev => ({ ...prev, [asgId]: 'success' }));
    }
  };

  const handleAsgSubmit = (asgId: string) => {
    const filename = asgFileSelected[asgId] || 'scanned_physics_induction_script.pdf';
    globalStateEngine.submitAssignment(asgId, student.barcodeId, filename, '1.4 MB');
    
    // Clear temp states
    setAsgUploadState(prev => ({ ...prev, [asgId]: 'idle' }));
    onStateChange();
  };

  // Extension request
  const submitExtensionRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (extensionRequestingVod && extensionReason.trim()) {
      globalStateEngine.requestExtension(
        student.barcodeId,
        extensionRequestingVod.week,
        extensionRequestingVod.id,
        extensionRequestingVod.title,
        extensionReason
      );

      // Create notification immediately
      globalStateEngine.addNotification(
        student.barcodeId,
        "Extension Request Submitted",
        `Requested 7-day extended playback for "${extensionRequestingVod.title}" has been sent for admin review.`,
        "Extension"
      );

      setExtensionRequestingVod(null);
      setExtensionReason('');
      onStateChange();
    }
  };

  // Past lesson purchase
  const handlePastLessonCheckout = (monthName: string) => {
    // Generate a completed payment specifically for the purchased month past pack
    const pastPrice = 3000;
    const mockPay: PaymentReceipt = {
      id: `pay-gen-${Date.now()}`,
      studentBarcodeId: student.barcodeId,
      studentName: student.fullName,
      studentEmail: student.email,
      batch: student.batch,
      month: monthName,
      amount: pastPrice,
      referenceCode: student.barcodeId,
      receiptFileUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500',
      tuteDelivery: 'Digital PDF',
      uploadedAt: new Date().toISOString().split('T')[0],
      status: 'Approved' // auto-approve store checkout for fluid design experience
    };
    state.payments.push(mockPay);

    // Give confirmation notification
    globalStateEngine.addNotification(
      student.barcodeId,
      `Store Purchase Unlocked!`,
      `You successfully bought the previous lesson pack for ${monthName}. Resources under LMS tabs are unlocked.`,
      'Payment'
    );

    setPurchasingMonth(null);
    globalStateEngine.saveState();
    onStateChange();
  };

  // Mark notifications as read
  const handleNotificationBellClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      myNotifications.forEach(n => { n.read = true; });
      globalStateEngine.saveState();
      onStateChange();
    }
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col md:flex-row transition-colors duration-250 ${
      theme === 'light' ? 'bg-[#f1f5f9] text-slate-800' : 'bg-gray-950 text-gray-100'
    }`}>
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className={`w-full md:w-64 border-r flex flex-col justify-between shrink-0 transition-colors duration-250 ${
        theme === 'light' ? 'bg-white border-slate-200' : 'bg-gray-950 border-gray-900'
      }`}>
        <div>
          {/* Header */}
          <div className={`p-6 border-b flex items-center gap-2 transition-colors duration-250 ${
            theme === 'light' ? 'border-slate-100' : 'border-gray-905'
          }`}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white">
              <Compass className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div>
              <span className={`font-display font-black text-sm tracking-widest block ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>PHYSICS <span className="text-cyan-500 font-extrabold">PULSE</span></span>
              <span className="text-[9px] text-gray-500 uppercase tracking-widest font-mono block -mt-0.5">Student Dashboard</span>
            </div>
          </div>

          {/* Student mini bio widget */}
          <div className={`p-4 border-b transition-colors duration-250 ${
            theme === 'light' ? 'bg-slate-50/50 border-slate-100' : 'bg-gray-900/40 border-gray-900'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs border ${
                theme === 'light' 
                  ? 'bg-cyan-50 border-cyan-200 text-cyan-600' 
                  : 'bg-cyan-950 border-cyan-800/30 text-cyan-300'
              }`}>
                {student.fullName.substring(0, 2).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <span className={`text-xs font-bold block truncate ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>{student.fullName}</span>
                <span className="text-[10px] text-cyan-500 font-mono tracking-wider">{student.barcodeId}</span>
              </div>
            </div>
            {student.isScholarship && (
              <span className="mt-2.5 inline-flex items-center gap-1 bg-amber-950/80 border border-amber-700/50 text-amber-300 text-[9px] px-2 py-0.5 rounded-full font-mono font-medium">
                <Sparkles className="w-2.5 h-2.5" /> Scholarship Profile Linked
              </span>
            )}
          </div>

          {/* Links Grid */}
          <nav className="p-4 space-y-1.5">
            <button
              id="tab-home-btn"
              onClick={() => setActiveTab('home')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border-l-4 border-cyan-500 text-cyan-100'
                  : 'text-gray-400 hover:bg-gray-900/60 hover:text-white'
              }`}
            >
              <Video className="w-4 h-4" /> LMS Virtual Classroom
            </button>

            <button
              id="tab-asg-btn"
              onClick={() => setActiveTab('assignments')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeTab === 'assignments'
                  ? 'bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border-l-4 border-cyan-500 text-cyan-100'
                  : 'text-gray-400 hover:bg-gray-900/60 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" /> Assignments Workspace
            </button>

            <button
              id="tab-store-btn"
              onClick={() => setActiveTab('store')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeTab === 'store'
                  ? 'bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border-l-4 border-cyan-500 text-cyan-100'
                  : 'text-gray-400 hover:bg-gray-900/60 hover:text-white'
              }`}
            >
              <ShoppingCart className="w-4 h-4" /> Past lesson Packs Store
            </button>

            <button
              id="tab-profile-btn"
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border-l-4 border-cyan-500 text-cyan-100'
                  : 'text-gray-400 hover:bg-gray-900/60 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" /> Student Profile & Settings
            </button>
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="p-4 border-t border-gray-950">
          <button
            id="st-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-xs text-red-400 hover:bg-red-950/20 transition hover:text-red-300 font-bold uppercase tracking-wider cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout portal
          </button>
        </div>
      </aside>

      {/* MAIN BODY AREA */}
      <main className={`flex-1 flex flex-col min-w-0 transition-colors duration-250 ${
        theme === 'light' ? 'bg-[#f8fafc]' : 'bg-gray-950'
      }`}>
        
        {/* TOP BAR / PORTAL HEADER */}
        <header className={`h-16 border-b px-6 flex items-center justify-between shrink-0 backdrop-blur relative z-[90] transition-all duration-250 ${
          theme === 'light' ? 'border-slate-200 bg-white/80' : 'border-gray-900 bg-gray-950/40'
        }`}>
          {/* Global Search form */}
          <div className="relative w-72">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="student-globalsearch-input"
              type="text"
              placeholder="Search videos, PDFs, assignments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`rounded-lg pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:border-cyan-500 w-full transition-colors duration-250 ${
                theme === 'light'
                  ? 'bg-slate-100 border border-slate-200 text-slate-800 placeholder-slate-400'
                  : 'bg-gray-900 border border-gray-800 text-gray-200'
              }`}
            />
          </div>

          <div className="flex items-center gap-4">
            
            {/* Simulation Header alerts */}
            <div className={`hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-mono transition-colors duration-250 ${
              theme === 'light'
                ? 'bg-slate-100 border-slate-200 text-slate-700'
                : 'bg-gray-900/80 border-gray-800 text-gray-300'
            }`}>
              <span className={theme === 'light' ? 'text-slate-400' : 'text-gray-500'}>Date:</span>
              <strong className={theme === 'light' ? 'text-slate-800' : 'text-gray-300'}>June {currentDay}, 2026</strong>
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
            </div>

            {/* Notification drop center */}
            <div className="relative">
              <button
                id="bell-notif-btn"
                onClick={handleNotificationBellClick}
                className={`p-2 border rounded-lg transition relative cursor-pointer ${
                  theme === 'light'
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-500 hover:text-slate-800'
                    : 'bg-gray-900 hover:bg-gray-850 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-650 text-white font-mono text-[9px] flex items-center justify-center font-bold animate-bounce">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className={`absolute right-0 mt-2 w-80 border rounded-xl shadow-2xl z-[100] p-4 max-h-[360px] overflow-y-auto transition-colors duration-250 ${
                  theme === 'light' ? 'bg-white border-slate-250 text-slate-800 shadow-slate-200' : 'bg-gray-950 border-gray-800 text-gray-100 shadow-black'
                }`}>
                  <div className={`flex items-center justify-between border-b pb-2 mb-2 ${
                    theme === 'light' ? 'border-slate-150' : 'border-gray-900'
                  }`}>
                    <span className={`text-xs font-bold flex items-center gap-1.5 ${
                      theme === 'light' ? 'text-slate-900' : 'text-gray-100'
                    }`}>
                      <Bell className="w-3.5 h-3.5 text-cyan-500 animate-pulse" /> Notifications Stream
                    </span>
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className={`text-[10px] ${theme === 'light' ? 'text-slate-400 hover:text-slate-600' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      Close
                    </button>
                  </div>
                  {myNotifications.length === 0 ? (
                    <div className="text-center py-6 text-[11px] text-gray-500">
                      No communications recorded.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {myNotifications.map((notif) => (
                        <div key={notif.id} className={`p-2.5 rounded-lg border transition text-left ${
                          theme === 'light'
                            ? 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                            : 'bg-gray-900/60 border-gray-900/80 hover:bg-gray-900'
                        }`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400">{notif.title}</span>
                            <span className={`text-[8px] font-mono ${theme === 'light' ? 'text-slate-400' : 'text-gray-500'}`}>{notif.sentAt}</span>
                          </div>
                          <p className={`text-[10px] leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>
                            {notif.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* active class details pin */}
            <span className={`hidden sm:inline text-[10px] font-bold uppercase tracking-wider font-mono px-3 py-1.5 rounded-lg border transition-colors duration-250 ${
              theme === 'light'
                ? 'bg-cyan-50 border-cyan-200 text-cyan-600'
                : 'bg-cyan-950/60 border-cyan-1000/60 text-cyan-300'
            }`}>
              {student.batch}
            </span>
          </div>
        </header>

        {/* PERSISTENT RUNTIME BANNER (For simulated grace-period warnings prior to 7th lockout) */}
        {!isLockedOut && isGraceActive && (
          <div className="bg-gradient-to-r from-amber-950/40 to-yellow-950/40 p-3.5 px-6 border-b border-yellow-900/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-500 animate-pulse flex-shrink-0" />
              <p className="text-amber-200">
                <strong>Monthly Grace Period is currently active (Day {currentDay}/7).</strong> Attend live meetings and view records freely. Lockout triggers automatically after the 7th.
              </p>
            </div>
            {paymentStatus === 'Unpaid' && (
              <button 
                onClick={() => {
                  const element = document.getElementById('payment-upload-zone');
                  if (element) element.scrollIntoView({ behavior: 'smooth' });
                  else setActiveTab('profile');
                }} 
                className="bg-amber-900 text-amber-200 hover:bg-amber-850 px-3 py-1 rounded font-bold cursor-pointer transition shrink-0"
              >
                Upload Receipt Now
              </button>
            )}
          </div>
        )}

        {/* MAIN BODY CONTENTS IF LOCKED OUT VIA PAYWALL */}
        {isLockedOut ? (
          <div id="student-paywall-screen" className="flex-1 flex items-center justify-center p-6 bg-gray-950 relative overflow-hidden">
            {/* Diagonal math formula styling to look scientific & beautiful */}
            <div className="absolute inset-0 opacity-[0.02] flex items-center justify-center select-none rotate-12 text-[140px] font-mono leading-none font-bold text-white tracking-widest pointer-events-none">
              Φ = Β·Α·cosθ<br/>
              ε = -dΦ/dt
            </div>

            <div className="w-full max-w-xl bg-gray-900/90 border-2 border-red-900/40 p-8 rounded-3xl shadow-3xl text-left backdrop-blur-3xl animate-fade-in relative">
              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-12 h-12 bg-red-950/80 border border-red-500/30 text-red-500 rounded-2xl flex items-center justify-center animate-pulse shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Monthly Classroom Lockout</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Simulated day of month: June {currentDay} (Lockout expired June 7th)</p>
                </div>
              </div>

              <div className="bg-red-950/20 border border-red-900/40 p-4 rounded-2xl mb-6 text-xs text-red-200 font-sans leading-relaxed">
                🚨 <strong>DUE PAYMENT ALERT:</strong> Access to materials and live VOD links for June 2026 is fully locked because your monthly deposit receipt is currently marked <strong>{paymentStatus}</strong>. Secure access within minutes by uploading your transaction voucher.
              </div>

              {/* Deposit account matrix */}
              <div className="bg-gray-950 border border-gray-850 rounded-2xl p-4 mb-6">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-mono">MANUAL BANK DEPOSIT DETAILS</span>
                <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase">Bank Entity</span>
                    <strong className="text-gray-200">Bank of Ceylon (BOC)</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase">Account Number</span>
                    <strong className="text-cyan-400">8492-3029-4822 (Branch 01)</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase">Acc Holder name</span>
                    <strong className="text-gray-200">Physics Pulse Tuition Ltd.</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase">Slip Reference *</span>
                    <strong className="text-yellow-400 font-bold underline select-all">{student.barcodeId}</strong>
                  </div>
                </div>
              </div>

              {/* Upload Drop Zone */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Delivery Preference:</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input 
                        type="radio" 
                        name="deliv" 
                        value="Digital PDF" 
                        checked={receiptDelivery === 'Digital PDF'}
                        onChange={() => setReceiptDelivery('Digital PDF')}
                        className="accent-cyan-500"
                      />
                      <span className="text-gray-300">Digital PDF (Free)</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input 
                        type="radio" 
                        name="deliv" 
                        value="Courier Delivery"
                        checked={receiptDelivery === 'Courier Delivery'}
                        onChange={() => setReceiptDelivery('Courier Delivery')}
                        className="accent-cyan-500"
                      />
                      <span className="text-gray-300">Courier Tute (+200 LKR)</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-gray-950 p-3 rounded-xl border border-gray-850 text-xs">
                  <span className="text-gray-400">Total Calculated Amount:</span>
                  <strong className="text-white text-sm font-mono">{totalPrice} LKR</strong>
                </div>

                {uploadProgress === 'success' ? (
                  <div className="bg-cyan-950/40 border border-cyan-500/40 p-4 rounded-xl text-center">
                    <CheckCircle2 className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                    <span className="text-xs text-white block font-bold">Transaction Screenshot Logged!</span>
                    <span className="text-[10px] text-gray-500 font-mono">receipt_deposit_june_2026.png</span>
                    
                    <div className="mt-4 flex gap-2">
                      <button 
                        onClick={() => setUploadProgress('idle')}
                        className="w-1/2 py-2 bg-gray-900 hover:bg-gray-850 text-gray-400 text-xs font-semibold rounded-lg"
                      >
                        Re-upload
                      </button>
                      <button 
                        id="submit-deposit-slip-btn"
                        onClick={handleReceiptSubmit}
                        className="w-1/2 py-2 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 text-white text-xs font-bold rounded-lg"
                      >
                        Submit to Review
                      </button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center transition cursor-pointer ${
                      dragActive ? 'border-cyan-500 bg-cyan-950/10' : 'border-gray-800 bg-gray-950/40 hover:border-cyan-500/30'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                    <span className="text-xs text-gray-300 font-bold block">Drag & Drop Deposit Slip Receipt</span>
                    <span className="text-[10px] text-gray-400 mt-1 block">Or click to select screenshot from local device files</span>
                    <span className="text-[9px] text-gray-600 block mt-1">(Supports JPG, PNG or PDF formats)</span>
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden" 
                      accept="image/*,application/pdf"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* REGULAR RETAINED VIEWS FOR ACCREDITED ACCOUNTS */
          <div className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
            
            {/* TAB: LMS HOME VIRTUAL CLASS */}
            {activeTab === 'home' && (
              <div className="space-y-6">
                
                {/* Embedded Zoom widget if Live Active */}
                {INITIAL_LIVE_SESSIONS.filter(ls => ls.batch === student.batch || ls.batch === 'Revision Batch').map((liveSession) => (
                  <div key={liveSession.id} className="relative overflow-hidden bg-gradient-to-r from-red-950/50 via-gray-900 to-gray-900 border border-red-500/25 p-5 rounded-2xl shadow-xl">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl" />
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-500/30 flex items-center justify-center text-red-500 animate-pulse-glow">
                            <Video className="w-5 h-5" />
                          </div>
                          {liveSession.isActive && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-950/80 border border-red-900/50 text-[9px] font-bold text-red-400 tracking-wider">
                              ● LIVE BROADCAST
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">Zoom link pinned</span>
                          </div>
                          <h4 className="font-display text-sm font-bold text-white mt-1">{liveSession.title}</h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right text-xs">
                          <span className="text-gray-500 block text-[9px] font-mono">MEETING CREDENTIALS</span>
                          <strong className="text-gray-300">ID: {liveSession.zoomMeetingId} {liveSession.zoomPassword ? `| Pass: ${liveSession.zoomPassword}` : ''}</strong>
                        </div>
                        <a 
                          href={liveSession.zoomLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          id="btn-join-zoom"
                          className="bg-red-650 hover:bg-red-650 text-white font-bold text-xs py-2 px-4 rounded-lg transform active:scale-95 transition"
                        >
                          Join Live Zoom
                        </a>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Calendar highlights & search query indicator */}
                {searchQuery && (
                  <div className="bg-cyan-950/20 border border-cyan-800/40 p-3 rounded-xl text-xs text-cyan-300">
                    Showing search results for query: "<strong>{searchQuery}</strong>". Click search bar "X" or clear queries to show all weeks.
                  </div>
                )}

                {/* Weeks Accordion containers */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-md font-bold text-gray-100 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-cyan-400" /> Syllabus Modules (June 2026 Core Class)
                    </h3>
                    <span className="text-xs text-gray-500 font-mono">Week 1 to Week 4 Resources</span>
                  </div>

                  {[1, 2, 3, 4].map((wk) => {
                    const isExpanded = expandedWeek === wk;
                    const weekVODs = visibleVODs.filter(v => v.week === wk);
                    const weekPDFs = visiblePDFs.filter(p => p.week === wk);
                    const weekAsgs = INITIAL_ASSIGNMENTS.filter(a => a.week === wk);

                    return (
                      <div key={wk} className="bg-gray-900/30 border border-gray-900 rounded-2xl overflow-hidden shadow-lg transition duration-200">
                        {/* Weekly Hub Header banner */}
                        <button
                          onClick={() => setExpandedWeek(isExpanded ? null : wk)}
                          className="w-full text-left p-5 flex items-center justify-between hover:bg-gray-900/55 transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gray-950 border border-gray-850 flex items-center justify-center font-display font-extrabold text-cyan-400 text-sm">
                              0{wk}
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-white font-mono uppercase tracking-widest">WEEK {wk} FRAMEWORK</h4>
                              <span className="text-[10px] text-gray-500 block mt-0.5">
                                {weekVODs.length} Lectures logged • {weekPDFs.length} Support Worksheet • {weekAsgs.length} Assignment dead-gates
                              </span>
                            </div>
                          </div>
                          <span className="text-cyan-400 font-bold">{isExpanded ? '−' : '+'}</span>
                        </button>

                        {isExpanded && (
                          <div className="p-5 border-t border-gray-950 bg-gray-950/20 space-y-4">
                            
                            {/* Videos Subsection */}
                            <div>
                              <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono mb-2 flex items-center gap-1">
                                <Video className="w-3 h-3 text-cyan-400" /> Secure VOD recording Playback stream
                              </h5>
                              {weekVODs.length === 0 ? (
                                <p className="text-[10px] text-gray-600 italic">No lectures in this search criteria.</p>
                              ) : (
                                <div className="space-y-3">
                                  {weekVODs.map((vod) => (
                                    <div key={vod.id} className="bg-gray-950 border border-gray-900 rounded-xl p-4">
                                      <div className="flex flex-col md:flex-row gap-4">
                                        
                                        {/* Player visual box */}
                                        <div className="w-full md:w-80 shrink-0">
                                          {vod.isExpired ? (
                                            <div className="bg-gray-900 border border-gray-800 rounded-lg aspect-video flex flex-col items-center justify-center p-4 text-center">
                                              <Clock className="w-8 h-8 text-red-500/80 mb-2 animate-pulse" />
                                              <span className="text-xs font-bold text-red-200 block">Recording Expired (1-Week Limit)</span>
                                              <p className="text-[9px] text-gray-500 leading-normal max-w-[200px] mt-1">
                                                Active access terminated on Week class-day update. Submit an access expansion.
                                              </p>
                                              <button 
                                                onClick={() => setExtensionRequestingVod(vod)}
                                                className="mt-3 bg-red-950/60 hover:bg-red-900/60 border border-red-900/40 text-red-300 font-bold text-[10px] py-1 px-3 rounded-lg transition"
                                              >
                                                Request VOD Extension
                                              </button>
                                            </div>
                                          ) : (
                                            <div className="relative rounded-lg overflow-hidden border border-gray-850 aspect-video group">
                                              {/* YouTube Privacy Embed Player */}
                                              <iframe 
                                                className="w-full h-full pointer-events-auto"
                                                src={`https://www.youtube-nocookie.com/embed/${vod.youtubeId}?modestbranding=1&rel=0&iv_load_policy=3&controls=1&showinfo=0`}
                                                title={vod.title}
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                                referrerPolicy="no-referrer"
                                              />

                                              {/* Dynamic Floating watermark to prevent piracy */}
                                              <div 
                                                id={`watermark-overlay-${vod.id}`} 
                                                className="absolute inset-0 pointer-events-none select-none overflow-hidden z-10 font-mono text-[10px] font-bold text-cyan-400/20"
                                              >
                                                <div className="absolute animate-watermark whitespace-nowrap bg-gray-950/40 backdrop-blur-[0.5px] px-2 py-1 rounded border border-cyan-500/10">
                                                  PULSE_SECURE://{student.barcodeId}
                                                </div>
                                              </div>
                                            </div>
                                          )}
                                        </div>

                                        {/* Video details text description */}
                                        <div className="flex-1 flex flex-col justify-between">
                                          <div>
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                              <span className="inline-block bg-cyan-950 text-cyan-400 text-[9px] font-bold px-2 py-0.5 rounded">
                                                {vod.durationString} Record length
                                              </span>
                                              
                                              {vod.isExtended && (
                                                <span className="inline-block bg-emerald-950 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-900">
                                                  ✓ RESTORED EXTENSION ACTIVE
                                                </span>
                                              )}
                                              
                                              {vod.googleDriveFileId && (
                                                <span className="inline-block bg-gray-900 text-gray-500 text-[9px] font-mono px-2 py-0.5 rounded select-all" title="Future-proof File Storage ID abstraction">
                                                  Asset: GD_ID({vod.googleDriveFileId})
                                                </span>
                                              )}
                                            </div>
                                            <h4 className="font-display text-sm font-bold text-white mt-2">{vod.title}</h4>
                                            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                                              Official stream mapped directly via secure CDN routes. Displays actual student identification in floating variables to prevent filming or public leakage.
                                            </p>
                                          </div>

                                          <div className="mt-4 border-t border-gray-900 pt-3 flex items-center justify-between text-[11px] text-gray-500">
                                            <span>Broadcasted: {vod.releaseDate}</span>
                                            <span className="text-[9px] font-mono select-all">Secure API MD5 Verification Match</span>
                                          </div>
                                        </div>

                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* PDFs Worksheets Subsection */}
                            <div>
                              <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono mb-2 flex items-center gap-1">
                                <FileText className="w-3 h-3 text-cyan-400" /> Digital worksheets & resources (PDF downloads)
                              </h5>
                              {weekPDFs.length === 0 ? (
                                <p className="text-[10px] text-gray-650 italic">No notes linked for this search query block.</p>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {weekPDFs.map((pdf) => (
                                    <div key={pdf.id} className="bg-gray-950 border border-gray-900 rounded-xl p-3 flex items-center justify-between">
                                      <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-lg bg-cyan-950/60 border border-cyan-900/30 flex items-center justify-center text-cyan-400">
                                          <FileText className="w-4 h-4" />
                                        </div>
                                        <div>
                                          <h6 className="text-xs font-bold text-gray-200 truncate max-w-[190px]">{pdf.title}</h6>
                                          <span className="text-[9px] text-gray-500 block font-mono">Size: {pdf.fileSize} • Drive File ID: {pdf.googleDriveId}</span>
                                        </div>
                                      </div>
                                      <a 
                                        href={`https://docs.google.com/uc?export=download&id=${pdf.googleDriveId}`}
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="p-1 px-3 bg-gray-900 hover:bg-gray-850 border border-gray-800 text-cyan-400 font-bold text-[10px] rounded-lg transition"
                                      >
                                        Download PDF
                                      </a>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* MODALS: Extension Request Modal */}
                {extensionRequestingVod && (
                  <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-6 z-50">
                    <div className="bg-gray-900 border border-gray-800 p-6 rounded-3xl w-full max-w-md shadow-3xl text-left animate-zoom-in">
                      <h4 className="font-display text-md font-bold text-white mb-1">Submit VOD Extension Request</h4>
                      <p className="text-xs text-cyan-400 font-mono mb-4">{extensionRequestingVod.title}</p>
                      
                      <form onSubmit={submitExtensionRequest} className="space-y-4">
                        <div>
                          <label className="block text-[11px] text-gray-400 uppercase font-mono mb-1.5">Reason for access prolongation *</label>
                          <textarea 
                            required
                            rows={3}
                            placeholder="e.g. Sickness/Admitted, joining the batch late, or power outage. This reasoning is evaluated directly by admin..."
                            value={extensionReason}
                            onChange={(e) => setExtensionReason(e.target.value)}
                            className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>

                        <div className="bg-cyan-950/30 border border-cyan-800/40 p-3 rounded-lg text-[10px] text-gray-400 leading-relaxed">
                          ✓ <strong>Evaluation Term:</strong> Once sent, the pending status is logged in the admin controller. Tutors will grant or reject the request within 12 hours.
                        </div>

                        <div className="flex gap-2 justify-end">
                          <button 
                            type="button" 
                            onClick={() => setExtensionRequestingVod(null)}
                            className="p-2 px-4 bg-gray-950 hover:bg-gray-900 border border-gray-850 rounded-xl text-xs font-semibold cursor-pointer text-gray-400 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit"
                            className="p-2 px-5 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 rounded-xl text-xs font-bold text-white cursor-pointer"
                          >
                            Send request
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* TAB: ASSIGNMENTS WORKSPACE */}
            {activeTab === 'assignments' && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-left mb-6">
                  <h2 className="font-display text-xl font-bold text-white flex items-center gap-1.5">
                    <FileText className="w-5 h-5 text-cyan-400" /> Classwork & Paper Submissions
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Submit your scanned analytical solutions before deadlines for assessment.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {INITIAL_ASSIGNMENTS.map((asg) => {
                    const submission = state.submissions.find(
                      s => s.assignmentId === asg.id && s.studentBarcodeId === student.barcodeId
                    );
                    
                    const isDragActiveForAsg = asgDragActive[asg.id] || false;
                    const hasSelected = asgFileSelected[asg.id] || '';

                    return (
                      <div key={asg.id} className="bg-gray-900/35 border border-gray-900 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                        
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="bg-cyan-950 text-cyan-400 text-[9px] font-bold font-mono px-2 py-0.5 rounded">
                                Week {asg.week} Assignment
                              </span>
                              <span className="text-[10px] text-gray-500 font-mono">Max: {asg.maxPoints} Points</span>
                            </div>
                            <h4 className="font-display text-sm font-bold text-white mt-1.5 mb-2">{asg.title}</h4>
                            <p className="text-xs text-gray-400 leading-relaxed max-w-2xl mb-4">
                              {asg.description}
                            </p>
                            <div className="text-[11px] text-gray-500">
                              Deadline: <strong className="text-gray-300">{asg.dueDate}</strong>
                            </div>
                          </div>

                          {/* Submission controls mapping */}
                          <div className="w-full md:w-72 shrink-0">
                            {submission ? (
                              <div className="bg-gray-950/80 border border-gray-850 rounded-2xl p-4 text-center">
                                {submission.status === 'Graded' ? (
                                  <div className="space-y-2">
                                    <span className="bg-emerald-950/60 border border-emerald-900/40 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded-full inline-flex items-center gap-1">
                                      <Check className="w-3.5 h-3.5" /> Evaluated & Passed
                                    </span>
                                    <div className="text-2xl font-bold font-display text-white">
                                      {submission.grade} <span className="text-xs text-gray-500">/ 100</span>
                                    </div>
                                    <p className="text-[11px] text-gray-400 italic bg-gray-900/60 p-2 rounded-lg border border-gray-800">
                                      "{submission.feedback}"
                                    </p>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <span className="bg-cyan-950/80 text-cyan-400 text-[10px] font-bold px-3 py-1 rounded-full inline-flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5 animate-spin" /> Received - Review Pending
                                    </span>
                                    <p className="text-[11px] text-gray-400 mt-1 max-w-[200px] mx-auto">
                                      Your scanner PDF file has been logged into the tutor's grading dashboard.
                                    </p>
                                    <div className="text-[9px] text-gray-500 font-mono">{submission.fileName}</div>
                                  </div>
                                )}
                              </div>
                            ) : (
                              /* Interactive Drag/Drop Selector */
                              <div className="space-y-3">
                                {asgUploadState[asg.id] === 'success' ? (
                                  <div className="bg-cyan-950/40 border border-cyan-500/40 p-4 rounded-xl text-center">
                                    <span className="text-xs text-white block font-bold mb-1">Scanned Copy Loaded!</span>
                                    <span className="text-[9px] text-cyan-400 block font-mono uppercase truncate mb-3">{hasSelected}</span>
                                    
                                    <div className="flex gap-2">
                                      <button 
                                        onClick={() => {
                                          setAsgFileSelected(prev => ({ ...prev, [asg.id]: '' }));
                                          setAsgUploadState(prev => ({ ...prev, [asg.id]: 'idle' }));
                                        }}
                                        className="w-1/2 py-1.5 bg-gray-900 text-gray-400 text-[10px] font-semibold rounded-lg"
                                      >
                                        Change
                                      </button>
                                      <button 
                                        id={`submit-asg-btn-${asg.id}`}
                                        onClick={() => handleAsgSubmit(asg.id)}
                                        className="w-1/2 py-1.5 bg-cyan-600 text-white text-[10px] font-bold rounded-lg"
                                      >
                                        Submit Script
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div 
                                    onDragEnter={(e) => handleAsgDrag(e, asg.id)}
                                    onDragOver={(e) => handleAsgDrag(e, asg.id)}
                                    onDragLeave={(e) => handleAsgDrag(e, asg.id)}
                                    onDrop={(e) => handleAsgDrop(e, asg.id)}
                                    onClick={() => {
                                      const input = document.getElementById(`asg-input-${asg.id}`);
                                      if (input) input.click();
                                    }}
                                    className={`border-2 border-dashed rounded-2xl p-4 text-center transition cursor-pointer ${
                                      isDragActiveForAsg ? 'border-cyan-500 bg-cyan-950/10' : 'border-gray-800 hover:border-cyan-500/30 bg-gray-950/20'
                                    }`}
                                  >
                                    <Upload className="w-6 h-6 text-gray-500 mx-auto mb-1.5" />
                                    <span className="text-xs font-bold text-gray-350 block">Scan Submit Solutions</span>
                                    <span className="text-[9px] text-gray-500 block mt-0.5">Drag & Drop scanner PDF or Click</span>
                                    <input 
                                      type="file" 
                                      id={`asg-input-${asg.id}`}
                                      onChange={(e) => handleAsgFileSelect(e, asg.id)}
                                      className="hidden" 
                                      accept="application/pdf,image/*"
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: PAST LESSON STORES */}
            {activeTab === 'store' && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-left">
                  <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-cyan-400" /> Past Monthly Lesson Packs
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Buy previous months tutes & lectures. Past months roll into the store on the 5th of each month.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { month: 'May 2026', topics: 'Topic: Circular Motion, Heat Radiators & Core Newtonian Mechanics.' },
                    { month: 'April 2026', topics: 'Topic: Classical Mechanics, Dimensions, Vector Components & Mathematical Pre-calculus.' }
                  ].map((pPack) => {
                    // Check if bought already
                    const isBought = state.payments. some(
                      p => p.studentBarcodeId === student.barcodeId && p.month === pPack.month && p.status === 'Approved'
                    );

                    return (
                      <div key={pPack.month} className="bg-gray-900/40 border border-gray-900 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-black font-mono text-cyan-400 uppercase tracking-widest">{pPack.month}</span>
                            <span className="bg-cyan-950 text-cyan-400 text-xs font-bold font-mono px-3 py-1 rounded">3000 LKR</span>
                          </div>
                          <h4 className="font-display text-sm font-bold text-white mb-2">Full Lecture & PDF Compilation pack</h4>
                          <p className="text-xs text-gray-400 leading-relaxed mb-4">
                            {pPack.topics} Contains exactly 4 weeks of full-gated recordings with complete PDF downloads.
                          </p>

                          {isBought ? (
                            <div className="bg-emerald-950/40 border border-emerald-900/40 p-3 rounded-xl text-center text-xs text-emerald-300 font-bold mb-4">
                              ✓ UNLOCKED (Added to your active curriculum modules)
                            </div>
                          ) : (
                            <div className="bg-gray-950 p-3 rounded-xl border border-gray-850 text-[10px] text-gray-400 leading-normal mb-4">
                              🛒 Unlocks 4x premium watermarked YouTube streams + 4x companion homework sheets. Available instantly on checkout approval.
                            </div>
                          )}
                        </div>

                        {!isBought && (
                          <button 
                            onClick={() => setPurchasingMonth(pPack.month)}
                            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition cursor-pointer uppercase flex items-center justify-center gap-1.5"
                          >
                            <ShoppingCart className="w-4 h-4" /> Checkout Lesson pack
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Purchasing payment modal mock Checkout */}
                {purchasingMonth && (
                  <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-6 z-50">
                    <div className="bg-gray-900 border border-gray-800 p-6 rounded-3xl w-full max-w-sm text-left shadow-2xl">
                      <h4 className="font-display text-sm font-bold text-white mb-2">Past Pack Purchase: {purchasingMonth}</h4>
                      <p className="text-xs text-gray-400 leading-relaxed mb-4">
                        To maintain direct and streamlined manual banking reconciliations, clicking "Checkout" will simulate a manual transfer of <strong>3000 LKR</strong> and instantly unlock resources.
                      </p>

                      <div className="bg-gray-950 p-3.5 rounded-xl text-xs font-mono mb-4 border border-gray-850">
                        <span className="text-[9px] text-gray-500 block">RECONCILIATION BARCODE REFERENCE</span>
                        <strong className="text-yellow-400 text-sm">{student.barcodeId}</strong>
                      </div>

                      <div className="flex gap-2 justify-end">
                        <button 
                          onClick={() => setPurchasingMonth(null)}
                          className="px-4 py-2 bg-gray-950 hover:bg-gray-900 border border-gray-850 rounded-lg text-xs font-semibold text-gray-400"
                        >
                          Cancel
                        </button>
                        <button 
                          id="submit-purchasing-checkout-btn"
                          onClick={() => handlePastLessonCheckout(purchasingMonth)}
                          className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-700 text-white text-xs font-bold rounded-lg"
                        >
                          Complete Checkout
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: PROFILE & ACCOUNT SETTINGS */}
            {activeTab === 'profile' && (
              <div className="space-y-6 animate-fade-in max-w-2xl">
                
                {/* Print barcode section first */}
                <div className="bg-gray-900/35 border border-gray-900 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row items-center gap-6 justify-between">
                  <div className="text-center md:text-left">
                    <h3 className="font-display text-md font-bold text-white">Student Academic ID Card</h3>
                    <p className="text-xs text-gray-400 mt-1">This generated barcode identity must be quoted as reference in all deposit slips.</p>
                    <div className="mt-4 flex items-center gap-2 justify-center md:justify-start">
                      <span className="font-mono text-cyan-400 font-bold bg-gray-950/80 p-2 border border-gray-850 rounded-lg text-xs tracking-wider">
                        {student.barcodeId}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => window.print()}
                    className="p-3 bg-gray-950 hover:bg-gray-900 border border-gray-850 text-xs font-bold text-cyan-400 rounded-xl transition flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Print Barcode Card
                  </button>
                </div>

                {/* Profile Edit details card */}
                <div className="bg-gray-900/35 border border-gray-900 p-6 rounded-3xl shadow-xl space-y-4">
                  <h3 className="font-display text-sm font-bold text-white">Update Primary Communication Channels</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">Full Student Name (Immutable)</label>
                      <input 
                        type="text" 
                        disabled 
                        value={student.fullName}
                        className="w-full bg-gray-950/60 border border-gray-900/80 rounded-xl px-3 py-2 text-xs text-gray-400 focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">Active Batch (Immutable)</label>
                      <input 
                        type="text" 
                        disabled 
                        value={student.batch}
                        className="w-full bg-gray-950/60 border border-gray-900/80 rounded-xl px-3 py-2 text-xs text-gray-400 focus:outline-none" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">Personal Email</label>
                      <input 
                        type="email" 
                        value={student.email}
                        onChange={(e) => {
                          student.email = e.target.value; 
                          globalStateEngine.saveState();
                          onStateChange();
                        }}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">WhatsApp Mobile</label>
                      <input 
                        type="tel" 
                        value={student.whatsapp || ''}
                        placeholder="+9477..."
                        onChange={(e) => {
                          student.whatsapp = e.target.value; 
                          globalStateEngine.saveState();
                          onStateChange();
                        }}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono" 
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-[10px] text-gray-500 italic block">
                      ✓ Overwrite configurations directly in these input fields to sync system records instantly in LocalStorage.
                    </span>
                  </div>
                </div>

                {/* Payment History Log details */}
                <div className="bg-gray-900/35 border border-gray-900 p-6 rounded-3xl shadow-xl">
                  <h3 className="font-display text-sm font-bold text-white mb-4">Manual Deposit & Invoice log</h3>
                  
                  {state.payments.filter(p => p.studentBarcodeId === student.barcodeId).length === 0 ? (
                    <p className="text-xs text-gray-500 italic text-center py-4">No payment history recorded.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {state.payments.filter(p => p.studentBarcodeId === student.barcodeId).map((pay) => (
                        <div key={pay.id} className="p-3 bg-gray-950 border border-gray-850 rounded-xl flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{pay.month} Tuition</span>
                              <span className="text-[9px] font-mono text-gray-500">Ref: {pay.referenceCode}</span>
                            </div>
                            <span className="text-[10px] text-gray-400 block mt-0.5">
                              LKR {pay.amount} • Delivery: {pay.tuteDelivery}
                            </span>
                          </div>
                          
                          <div className="text-right">
                            <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded font-mono ${
                              pay.status === 'Approved' ? 'bg-emerald-950 text-emerald-300' :
                              pay.status === 'Under Review' || pay.status === 'Receipt Uploaded' ? 'bg-yellow-950 text-yellow-300' :
                              'bg-red-950 text-red-300'
                            }`}>
                              {pay.status}
                            </span>
                            {pay.rejectionReason && (
                              <span className="block text-[8px] text-red-400 mt-1 italic">Reason: {pay.rejectionReason}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Manual deposit slip upload zone inside settings */}
                  {paymentStatus !== 'Approved' && (
                    <div id="payment-upload-zone" className="mt-6 border-t border-gray-900 pt-6">
                      <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-wide mb-3">Post deposit screenshot</h4>
                      <div className="p-4 bg-gray-950 border border-gray-850 rounded-2xl flex flex-col sm:flex-row items-center gap-4 justify-between">
                        <div>
                          <span className="text-xs font-bold text-white block">Awaiting Verification payment</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">Set courier options and submit slip to avoid lockout.</span>
                        </div>
                        <button 
                          onClick={() => {
                            // Trigger paywall upload workflow by changing day to past 7th temporarily
                            state.simulatedCurrentDay = 14;
                            globalStateEngine.saveState();
                            onStateChange();
                          }}
                          className="bg-yellow-600 text-black text-xs py-1.5 px-3 rounded-lg font-bold"
                        >
                          Launch Receipt Uploader
                        </button>
                      </div>
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>
        )}

      </main>
    </div>
  );
}
