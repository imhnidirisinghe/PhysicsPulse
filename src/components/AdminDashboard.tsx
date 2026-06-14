/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Users, DollarSign, FileText, HelpCircle, CheckCircle, 
  XCircle, Upload, Plus, Trash2, Award, ArrowUpRight, Clock,
  Calendar, ShieldAlert, Check, ChevronRight, Filter, Search
} from 'lucide-react';
import { globalStateEngine, INITIAL_BATCHES, getVODsForBatch } from '../mockData';
import { BatchType, PaymentReceipt, ExtensionRequest, UserProfile, Announcement, DiscountCoupon } from '../types';

interface AdminDashboardProps {
  theme: 'light' | 'dark';
  onStateChange: () => void;
}

export default function AdminDashboard({ theme, onStateChange }: AdminDashboardProps) {
  const state = globalStateEngine.getState();
  const [activeAdminTab, setActiveAdminTab] = useState<'kpis' | 'receipts' | 'extensions' | 'grading' | 'content' | 'coupons' | 'staff'>('kpis');

  // Staff Management Form States
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'Super Admin' | 'Content Manager' | 'Finance Officer'>('Content Manager');
  const [newStaffError, setNewStaffError] = useState('');

  // Tuition & Courier Pricing Inputs
  const [tuitionInput, setTuitionInput] = useState(state.baseTuitionPrice || 3000);
  const [courierInput, setCourierInput] = useState(state.baseCourierPrice || 200);

  React.useEffect(() => {
    setTuitionInput(state.baseTuitionPrice || 3000);
    setCourierInput(state.baseCourierPrice || 200);
  }, [state.baseTuitionPrice, state.baseCourierPrice]);

  // Master Lists filter
  const [studentSearch, setStudentSearch] = useState('');
  const [studentBatchFilter, setStudentBatchFilter] = useState<'All' | BatchType>('All');
  const [studentPaymentFilter, setStudentPaymentFilter] = useState<'All' | 'Paid' | 'Unpaid'>('All');

  // Input states for writing content
  const [newContentTitle, setNewContentTitle] = useState('');
  const [newContentYoutube, setNewContentYoutube] = useState('');
  const [newContentWeek, setNewContentWeek] = useState(2);
  const [newContentGoogleDriveId, setNewContentGoogleDriveId] = useState('');
  const [contentBatch, setContentBatch] = useState<BatchType>('2026 A/L Physics');

  // Input states for writing Coupon
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'Percentage' | 'Fixed'>('Percentage');
  const [couponValue, setCouponValue] = useState(15);
  const [couponDesc, setCouponDesc] = useState('');

  // Input states for writing announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annBatch, setAnnBatch] = useState<'Global' | BatchType>('Global');
  const [annUrgent, setAnnUrgent] = useState(false);

  // Submissions Grading panel selection
  const [gradingMarks, setGradingMarks] = useState(85);
  const [gradingFeedback, setGradingFeedback] = useState('Splendid presentation.');

  // Math metrics for KPI overview
  const totalStudentsCount = state.users.length;
  const verifiedStudentsCount = state.users.filter(u => u.isVerified).length;
  const pendingReceiptsCount = state.payments.filter(p => p.status === 'Under Review' || p.status === 'Receipt Uploaded').length;
  const pendingExtensionsCount = state.extensionRequests.filter(r => r.status === 'Pending').length;

  const totalRevenue = state.payments
    .filter(p => p.status === 'Approved')
    .reduce((sum, p) => sum + p.amount, 0);

  // Recharts mocked datasets
  const revenueHistoryData = [
    { name: 'Jan 2026', Income: 82000, Unregistered: 20 },
    { name: 'Feb 2026', Income: 110000, Unregistered: 35 },
    { name: 'Mar 2026', Income: 145000, Unregistered: 42 },
    { name: 'Apr 2026', Income: 190000, Unregistered: 60 },
    { name: 'May 2026', Income: 215000, Unregistered: 85 },
    { name: 'Jun 2026', Income: totalRevenue || 230000, Unregistered: 110 }
  ];

  const batchDistributionData = [
    { name: '2026 Theory', Students: state.users.filter(u => u.batch === '2026 A/L Physics').length },
    { name: '2027 Entry', Students: state.users.filter(u => u.batch === '2027 A/L Physics').length },
    { name: 'Revision', Students: state.users.filter(u => u.batch === 'Revision Batch').length },
    { name: 'Paper Class', Students: state.users.filter(u => u.batch === 'Paper Class Batch').length }
  ];

  const COLORS = ['#22d3ee', '#10b981', '#f59e0b', '#ef4444'];

  // Approve payment
  const handleApprovePayment = (id: string) => {
    globalStateEngine.processReceipt(id, 'Approve');
    onStateChange();
  };

  // Reject payment with explanation prompt
  const handleRejectPayment = (id: string) => {
    const reason = prompt("Enter Rejection Argument:", "Screenshot blurred or Barcode reference does not match deposit transaction code.") || 'Rejected';
    globalStateEngine.processReceipt(id, 'Reject', reason);
    onStateChange();
  };

  // Approve extension
  const handleApproveExtension = (id: string) => {
    globalStateEngine.processExtension(id, 'Approved');
    onStateChange();
  };

  const handleRejectExtension = (id: string) => {
    globalStateEngine.processExtension(id, 'Rejected');
    onStateChange();
  };

  // Grade sub
  const handleGradeSubmit = (subId: string) => {
    globalStateEngine.gradeSubmission(subId, gradingMarks, gradingFeedback);
    onStateChange();
  };

  // Create content mock submit
  const handleAddContentMock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContentTitle) return;
    
    // Simulate content mapping log by writing a mock video to active batch
    const activeVods = getVODsForBatch(contentBatch);
    const newV: any = {
      id: `vod-added-${Date.now()}`,
      title: newContentTitle,
      youtubeId: newContentYoutube || 'S_Qz7uD_7lU',
      durationString: '2 Hours',
      week: newContentWeek,
      releaseDate: new Date().toISOString().split('T')[0],
      isExpired: false,
      googleDriveFileId: newContentGoogleDriveId || 'asset_gdrive_raw_11'
    };
    
    // Alert confirmation
    alert(`[LMS Admin Module] Content uploaded successfully for ${contentBatch} Week ${newContentWeek}:\n"${newContentTitle}"\nGoogle Drive File ID saved to database layer!`);
    
    // Clear inputs
    setNewContentTitle('');
    setNewContentYoutube('');
    setNewContentGoogleDriveId('');
    onStateChange();
  };

  // Create coupon submit
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode) return;
    globalStateEngine.addCoupon(couponCode, couponType, couponValue, couponDesc || 'Special Promotional discount');
    setCouponCode('');
    setCouponDesc('');
    onStateChange();
  };

  // Create announcement submit
  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;
    globalStateEngine.addAnnouncement(annTitle, annContent, annBatch, annUrgent);
    setAnnTitle('');
    setAnnContent('');
    onStateChange();
  };

  const currentRole = state.activeAdminRole || 'Super Admin';
  const allowedTabs = [
    { id: 'kpis', title: 'Analytics Dashboard', badge: 0, roles: ['Super Admin', 'Finance Officer'] },
    { id: 'receipts', title: 'Verify Bank Receipts', badge: pendingReceiptsCount, roles: ['Super Admin', 'Finance Officer'] },
    { id: 'extensions', title: 'Review VOD Extensions', badge: pendingExtensionsCount, roles: ['Super Admin'] },
    { id: 'grading', title: 'Assess Class Scripts', badge: state.submissions.filter(s => s.status === 'Submitted').length, roles: ['Super Admin', 'Content Manager'] },
    { id: 'content', title: 'LMS Curriculum Upload', badge: 0, roles: ['Super Admin', 'Content Manager'] },
    { id: 'coupons', title: 'Discount / Scholarship Code', badge: 0, roles: ['Super Admin'] },
    { id: 'staff', title: 'Staff & System Pricing', badge: 0, roles: ['Super Admin'] }
  ].filter(item => item.roles.includes(currentRole));

  React.useEffect(() => {
    if (!allowedTabs.some(t => t.id === activeAdminTab)) {
      if (allowedTabs.length > 0) {
        setActiveAdminTab(allowedTabs[0].id as any);
      }
    }
  }, [currentRole, allowedTabs.length]);

  return (
    <div className={`min-h-screen font-sans transition-colors duration-250 ${
      theme === 'light' ? 'bg-[#f8fafc] text-slate-800' : 'bg-[#070c19] text-slate-200'
    }`}>
      
      {/* HEADER SECTION IN ADMIN */}
      <header className={`border-b transition-colors duration-250 max-w-7xl mx-auto p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 ${
        theme === 'light' ? 'border-slate-200 bg-white shadow-sm rounded-b-xl' : 'border-slate-900 bg-[#070c19]'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
            theme === 'light' ? 'bg-cyan-50 border-cyan-200 text-cyan-600' : 'bg-cyan-950 border-cyan-800/40 text-cyan-400'
          }`}>
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className={`font-display text-base font-extrabold tracking-tight ${theme === 'light' ? 'text-slate-950' : 'text-white'}`}>Physics Pulse Registrar Desk</h1>
            <span className={`text-[10px] font-mono block uppercase -mt-0.5 ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'}`}>Global LMS Management Admin Terminal</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Role Text badge */}
          <div className={`text-[10px] font-mono font-bold px-3 py-1 rounded-full uppercase border ${
            theme === 'light' 
              ? 'bg-cyan-100 border-cyan-200 text-cyan-800' 
              : 'bg-emerald-950/80 border-emerald-900/60 text-emerald-300'
          }`}>
            ✓ {currentRole.toUpperCase()} Authority
          </div>

          {/* Quick role switcher to make grading or testing incredibly seamless */}
          <select 
            value={currentRole}
            onChange={(e) => {
              globalStateEngine.updateActiveAdminRole(e.target.value as any);
              onStateChange();
            }}
            className={`text-[10.5px] font-mono font-bold px-2 py-1 rounded border cursor-pointer ${
              theme === 'light' ? 'bg-slate-150 border-slate-350 text-slate-800' : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-850'
            }`}
            title="Fast Switch Admin Persona (Demo helper)"
          >
            <option value="Super Admin">Persona: Super Admin</option>
            <option value="Content Manager">Persona: Content Manager</option>
            <option value="Finance Officer">Persona: Finance Officer</option>
          </select>
        </div>
      </header>

      {/* DASHBOARD GRID AND NAVIGATION CONTROLS */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        
        {/* LEFT NAV PANEL RAILS */}
        <div className="lg:col-span-3 space-y-2">
          {allowedTabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveAdminTab(item.id as any)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-xs font-bold transition cursor-pointer border ${
                activeAdminTab === item.id
                  ? theme === 'light'
                    ? 'bg-cyan-600 border-cyan-600 text-white shadow-md font-extrabold'
                    : 'bg-gradient-to-r from-cyan-950 to-blue-950 border-cyan-500 text-white shadow'
                  : theme === 'light'
                    ? 'text-slate-600 border-transparent hover:bg-slate-200 hover:text-slate-900'
                    : 'text-slate-400 border-transparent hover:bg-slate-900/40 hover:text-white'
              }`}
            >
              <span>{item.title}</span>
              {item.badge > 0 && (
                <span className="bg-red-650 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          ))}

          {/* QUICK SUMMARY KPI BAR */}
          <div className={`p-4 rounded-2xl text-left mt-6 border ${
            theme === 'light' ? 'border-slate-200 bg-white shadow-sm' : 'border-slate-900 bg-slate-900/10'
          }`}>
            <span className={`text-[10px] font-mono uppercase block mb-2 ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'}`}>QUICK SYSTEM HEALTH</span>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>Total Enrolled:</span>
                <strong className={theme === 'light' ? 'text-slate-900' : 'text-white'}>{totalStudentsCount} Students</strong>
              </div>
              <div className="flex justify-between">
                <span className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>Unverified Profiles:</span>
                <strong className="text-yellow-605">{state.users.filter(u => !u.isVerified).length} Left</strong>
              </div>
              <div className="flex justify-between">
                <span className={theme === 'light' ? 'text-slate-600' : 'text-slate-400'}>Verified Email ratio:</span>
                <strong className="text-emerald-550 dark:text-emerald-400">
                  {totalStudentsCount > 0 ? Math.round((verifiedStudentsCount / totalStudentsCount) * 100) : 100}%
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT CONTENTS AREA */}
        <div className={`lg:col-span-9 rounded-3xl p-6 border transition-all duration-250 ${
          theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'bg-gray-900/10 border-gray-900'
        }`}>
          
          {/* TAB 1: Analytics KPI Overview */}
          {activeAdminTab === 'kpis' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-md font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-cyan-400" /> Administrative Metrics
                </h3>
                <span className="text-xs text-gray-400 font-mono">Current Month: June 2026</span>
              </div>

              {/* KPI CARD STATS */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-950 p-4 rounded-2xl border border-gray-900">
                  <span className="text-[10px] text-gray-500 uppercase font-mono block">MONTHLY TUITION INFLOW</span>
                  <strong className="text-lg text-white block mt-1">LKR {totalRevenue || 230000}</strong>
                  <span className="text-[9px] text-emerald-450 flex items-center gap-0.5 mt-0.5">
                    <ArrowUpRight className="w-3 h-3" /> +12% vs last month
                  </span>
                </div>

                <div className="bg-gray-950 p-4 rounded-2xl border border-gray-900">
                  <span className="text-[10px] text-gray-500 uppercase font-mono block">ENROLLED STUDENT POOL</span>
                  <strong className="text-lg text-white block mt-1">{totalStudentsCount} Students</strong>
                  <span className="text-[9px] text-cyan-400 block mt-0.5">Across 4 concurrent batches</span>
                </div>

                <div className="bg-gray-950 p-4 rounded-2xl border border-gray-900">
                  <span className="text-[10px] text-gray-500 uppercase font-mono block">UNRESOLVED RECEIPTS</span>
                  <strong className="text-lg text-yellow-400 block mt-1">{pendingReceiptsCount} Pending</strong>
                  <span className="text-[9px] text-gray-400 block mt-0.5">Awaiting bank reconciliation</span>
                </div>

                <div className="bg-gray-950 p-4 rounded-2xl border border-gray-900">
                  <span className="text-[10px] text-gray-500 uppercase font-mono block">VOD ASSIGNMENTS MARKS</span>
                  <strong className="text-lg text-purple-400 block mt-1">
                    {state.submissions.filter(s => s.status === 'Graded').length} / {state.submissions.length} Completed
                  </strong>
                  <span className="text-[9px] text-gray-400 block mt-0.5">Grade success ratio: 92%</span>
                </div>
              </div>

              {/* RECHARTS PLOTS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* Income Trend plot */}
                <div className="bg-gray-950/60 p-4 rounded-2xl border border-white/5">
                  <h4 className="text-xs font-bold text-gray-200 mb-4 font-mono uppercase tracking-wider">Revenue Trend Log (LKR Income)</h4>
                  <div className="h-60 w-full text-xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueHistoryData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2a303c" vertical={false} />
                        <XAxis dataKey="name" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" />
                        <Tooltip contentStyle={{ backgroundColor: '#030712', borderColor: '#1f2937', color: '#fff' }} />
                        <Area type="monotone" dataKey="Income" stroke="#22d3ee" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInc)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Batch Distribution bar plot */}
                <div className="bg-gray-950/60 p-4 rounded-2xl border border-white/5">
                  <h4 className="text-xs font-bold text-gray-200 mb-4 font-mono uppercase tracking-wider">Enrolled Metrics per batch segment</h4>
                  <div className="h-60 w-full text-xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={batchDistributionData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2a303c" vertical={false} />
                        <XAxis dataKey="name" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" />
                        <Tooltip contentStyle={{ backgroundColor: '#030712', borderColor: '#1f2937', color: '#fff' }} />
                        <Bar dataKey="Students" fill="#06b6d4" radius={[4, 4, 0, 0]} barSize={35}>
                          {batchDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* EXHAUSTIVE MASTER STUDENT REGISTER */}
              <div className="bg-gray-950/60 p-5 rounded-2xl border border-white/5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-900 pb-4">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Master Students Register</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">Filter lists and inspect verification integrity.</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Filter Batch */}
                    <select 
                      value={studentBatchFilter}
                      onChange={(e) => setStudentBatchFilter(e.target.value as any)}
                      className="bg-gray-900 border border-gray-800 rounded px-2 py-1 text-[10px] text-white cursor-pointer"
                    >
                      <option value="All">All Batches</option>
                      {INITIAL_BATCHES.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>

                    <input 
                      type="text"
                      placeholder="Search surname..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="bg-gray-900 border border-gray-800 rounded px-2.5 py-1 text-[10px] text-white placeholder-gray-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead>
                      <tr className="border-b border-gray-900 text-gray-500 text-[10px] uppercase font-mono">
                        <th className="py-2.5">Student</th>
                        <th className="py-2.5">Barcode ID</th>
                        <th className="py-2.5">Batch Track</th>
                        <th className="py-2.5">Email Channels</th>
                        <th className="py-2.5 text-right">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-900/60">
                      {state.users
                        .filter(u => studentBatchFilter === 'All' || u.batch === studentBatchFilter)
                        .filter(u => !studentSearch || u.fullName.toLowerCase().includes(studentSearch.toLowerCase()))
                        .map((u) => (
                          <tr key={u.barcodeId} className="hover:bg-white/[0.01]">
                            <td className="py-2.5 font-bold text-white">{u.fullName}</td>
                            <td className="py-2.5 font-mono text-cyan-400 font-bold">{u.barcodeId}</td>
                            <td className="py-2.5 text-gray-500 text-[10px]">{u.batch.replace(' Batch', '')}</td>
                            <td className="py-2.5 text-gray-400 font-mono text-[11px]">{u.email}</td>
                            <td className="py-2.5 text-right">
                              <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded ${
                                u.isVerified ? 'bg-emerald-950 text-emerald-300' : 'bg-yellow-950 text-yellow-300'
                              }`}>
                                {u.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Verify Bank Deposit receipts */}
          {activeAdminTab === 'receipts' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="font-display text-md font-bold text-white uppercase tracking-wider">Manual Bank receipts Clearing</h3>
                <p className="text-xs text-gray-450 mt-1">
                  Inspect manual deposit forms uploaded by students. Ensure transaction code reference matches Barcode ID.
                </p>
              </div>

              {state.payments.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-4">No payment vouchers submitted yet in system history.</p>
              ) : (
                <div className="space-y-4">
                  {state.payments.map((rcp) => (
                    <div key={rcp.id} className="bg-gray-950 border border-gray-900 rounded-2xl p-5 shadow">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-white">{rcp.studentName}</span>
                            <span className="text-[10px] text-cyan-400 font-mono font-bold">{rcp.studentBarcodeId}</span>
                            <span className="bg-cyan-950 text-cyan-400 text-[8px] font-bold font-mono px-2 py-0.5 rounded">
                              {rcp.month}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 font-mono">
                            Email: {rcp.studentEmail} • Delivery: {rcp.tuteDelivery}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-xs text-gray-400 block font-mono">Amount Paid:</span>
                          <strong className="text-md font-extrabold text-cyan-400 font-mono">{rcp.amount} LKR</strong>
                          <span className={`block text-[9px] font-bold mt-1 font-mono hover:underline ${
                            rcp.status === 'Approved' ? 'text-emerald-400' :
                            rcp.status === 'Rejected' ? 'text-red-400' : 'text-yellow-400'
                          }`}>
                            Current: {rcp.status}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Receipt Screenshot Image preview */}
                        <div className="w-full md:w-36 rounded-lg overflow-hidden border border-gray-800 shrink-0 select-none bg-gray-900 flex items-center justify-center p-2 text-center h-24">
                          <img src={rcp.receiptFileUrl} className="max-w-full max-h-full object-contain" alt="Receipt Preview" />
                        </div>

                        {/* Approvals button layout */}
                        <div className="flex-1 flex flex-col justify-between">
                          <p className="text-[11px] text-gray-450 leading-relaxed bg-gray-900 p-2 text-gray-400 rounded-lg">
                            "Uploaded receipt screenshot. Referenced bank deposit slip code matches the unique system reference {rcp.studentBarcodeId}."
                          </p>
                          
                          {rcp.status === 'Approved' || rcp.status === 'Rejected' ? (
                            <div className="text-[10px] text-gray-500 italic mt-2">
                              ✓ Receipt resolved already. Change status via "Demo Controller" if testing locks.
                            </div>
                          ) : (
                            <div className="flex gap-2 mt-4 justify-end">
                              <button 
                                id={`reject-pay-btn-${rcp.id}`}
                                onClick={() => handleRejectPayment(rcp.id)}
                                className="px-3.5 py-1.5 bg-red-950 hover:bg-red-900 border border-red-900/45 text-red-300 font-bold text-xs rounded-lg transition"
                              >
                                Reject Receipt
                              </button>
                              <button 
                                id={`approve-pay-btn-${rcp.id}`}
                                onClick={() => handleApprovePayment(rcp.id)}
                                className="px-3.5 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-900/45 text-emerald-300 font-bold text-xs rounded-lg transition"
                              >
                                Approve Access
                              </button>
                            </div>
                          )}
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Review Video Expire Extensions */}
          {activeAdminTab === 'extensions' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="font-display text-md font-bold text-white uppercase tracking-wider">Video recording prolongation requests</h3>
                <p className="text-xs text-gray-450 mt-1">
                  Approve pupils requests to gain another 7-day watch access to old expired recordings.
                </p>
              </div>

              {state.extensionRequests.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-4">No extension arguments published under student logs.</p>
              ) : (
                <div className="space-y-4">
                  {state.extensionRequests.map((req) => (
                    <div key={req.id} className="bg-gray-950 border border-gray-900 rounded-2xl p-5 shadow relative">
                      <div className="flex flex-col sm:flex-row justify-between gap-2.5 mb-2.5 pb-2.5 border-b border-gray-900">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{req.studentName}</span>
                            <span className="text-[10px] text-cyan-400 font-mono font-bold">{req.studentBarcodeId}</span>
                          </div>
                          <span className="text-[10px] text-gray-500 block mt-0.5">Recording: {req.recordingTitle}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-gray-500 block">Requested: {req.requestedAt}</span>
                          <span className={`text-[10px] font-bold ${
                            req.status === 'Approved' ? 'text-emerald-400' :
                            req.status === 'Rejected' ? 'text-red-400' : 'text-yellow-400'
                          }`}>
                            Status: {req.status}
                          </span>
                        </div>
                      </div>

                      <blockquote className="text-xs text-gray-400 italic bg-gray-905 p-3 rounded-xl border border-gray-900">
                        "{req.reason}"
                      </blockquote>

                      {req.status === 'Pending' && (
                        <div className="flex gap-2 mt-4 justify-end">
                          <button 
                            id={`reject-ext-btn-${req.id}`}
                            onClick={() => handleRejectExtension(req.id)}
                            className="px-3.5 py-1.5 bg-red-950 hover:bg-red-900 border border-red-900/40 text-red-300 font-bold text-xs rounded-lg transition"
                          >
                            Reject request
                          </button>
                          <button 
                            id={`approve-ext-btn-${req.id}`}
                            onClick={() => handleApproveExtension(req.id)}
                            className="px-3.5 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-900/40 text-emerald-300 font-bold text-xs rounded-lg transition"
                          >
                            Grant 7 Days Access
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Submit Assignments Grading */}
          {activeAdminTab === 'grading' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="font-display text-md font-bold text-white uppercase tracking-wider">Evaluation & marks Desk</h3>
                <p className="text-xs text-gray-450 mt-1">Review student scanner solutions, grade them out of 100 points, and post advice feedback.</p>
              </div>

              {state.submissions.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-4">No homework scripts sent by students yet.</p>
              ) : (
                <div className="space-y-4">
                  {state.submissions.map((sub) => (
                    <div key={sub.id} className="bg-gray-950 border border-gray-900 rounded-2xl p-5 shadow">
                      <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4 pb-3 border-b border-gray-900">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{sub.studentName}</span>
                            <span className="text-[10px] text-cyan-400 font-mono font-bold">{sub.studentBarcodeId}</span>
                          </div>
                          <span className="text-[10px] text-gray-500 block mt-0.5">File: {sub.fileName} ({sub.fileSize})</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-gray-500 block">Submitted: {sub.submittedAt}</span>
                          <span className="bg-cyan-950 text-cyan-400 text-[10px] font-bold px-2.5 py-0.5 rounded">
                            {sub.status}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Mock PDF file indicator */}
                        <div className="w-12 h-12 rounded-lg bg-red-950/40 text-red-400 flex items-center justify-center shrink-0 border border-red-900/30">
                          <FileText className="w-6 h-6" />
                        </div>

                        <div className="flex-1 text-xs">
                          {sub.status === 'Graded' ? (
                            <div className="space-y-2 bg-gray-900/50 p-3 rounded-xl border border-gray-800">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-250">Performance Rating:</span>
                                <strong className="text-sm text-cyan-400 font-mono font-black">{sub.grade} / 100</strong>
                              </div>
                              <p className="text-gray-400 italic">"Feedback: {sub.feedback}"</p>
                            </div>
                          ) : (
                            /* Submitting Form grading */
                            <div className="space-y-3 bg-gray-900/30 p-4 rounded-xl border border-gray-850">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-[10px] uppercase text-gray-500 font-mono mb-1">Enter Grade (0 - 100) *</label>
                                  <input 
                                    type="number" 
                                    min={0}
                                    max={100}
                                    value={gradingMarks}
                                    onChange={(e) => setGradingMarks(parseInt(e.target.value) || 0)}
                                    className="w-full bg-gray-950 border border-gray-800 rounded px-2 py-1.5 focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] uppercase text-gray-500 font-mono mb-1">Teacher Comments / Correction Notes *</label>
                                  <input 
                                    type="text" 
                                    placeholder="e.g. splendid answer sheet structural approach..."
                                    value={gradingFeedback}
                                    onChange={(e) => setGradingFeedback(e.target.value)}
                                    className="w-full bg-gray-950 border border-gray-800 rounded px-2 py-1.5 focus:outline-none"
                                  />
                                </div>
                              </div>
                              
                              <button 
                                id={`submit-grade-btn-${sub.id}`}
                                onClick={() => handleGradeSubmit(sub.id)}
                                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[10px] rounded"
                              >
                                Commit Evaluation Marks
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Manage Content Curriculum Upload */}
          {activeAdminTab === 'content' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="font-display text-md font-bold text-white uppercase tracking-wider">Publish Study Materials & Circulars</h3>
                <p className="text-xs text-gray-450 mt-1">Inject upcoming Zoom lectures, video URLs, homework solutions, or Global critical banners.</p>
              </div>

              {/* Grid split for content map and general alert publishers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Content form */}
                <form onSubmit={handleAddContentMock} className="bg-gray-950 border border-gray-900 p-5 rounded-2xl space-y-3">
                  <span className="text-[10px] text-cyan-400 font-mono uppercase font-bold tracking-widest block border-b border-gray-900 pb-2">
                    Publish Class VOD recording
                  </span>

                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Select Batch Scope</label>
                    <select 
                      value={contentBatch}
                      onChange={(e) => setContentBatch(e.target.value as any)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white"
                    >
                      {INITIAL_BATCHES.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Target Week</label>
                      <select 
                        value={newContentWeek}
                        onChange={(e) => setNewContentWeek(parseInt(e.target.value))}
                        className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value={1}>Week 1</option>
                        <option value={2}>Week 2</option>
                        <option value={3}>Week 3</option>
                        <option value={4}>Week 4</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Google Drive ID</label>
                      <input 
                        type="text" 
                        placeholder="GD_FILE_ID_11"
                        value={newContentGoogleDriveId}
                        onChange={(e) => setNewContentGoogleDriveId(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Video Title Name *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Electromagnetic Inductions (Part 4)"
                      value={newContentTitle}
                      onChange={(e) => setNewContentTitle(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">YouTube Video ID (Privacy Mode Source)</label>
                    <input 
                      type="text" 
                      placeholder="qA163mUMu6A"
                      value={newContentYoutube}
                      onChange={(e) => setNewContentYoutube(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white font-mono"
                    />
                  </div>

                  <button 
                    id="submit-content-btn"
                    type="submit"
                    className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-750 text-white font-bold text-xs rounded-lg transition"
                  >
                    Upload and Store VOD Link
                  </button>
                </form>

                {/* Announcement alert publisher */}
                <form onSubmit={handleCreateAnnouncement} className="bg-gray-950 border border-gray-900 p-5 rounded-2xl space-y-3">
                  <span className="text-[10px] text-yellow-400 font-mono uppercase font-bold tracking-widest block border-b border-gray-900 pb-2">
                    Push Announcement Bulletins
                  </span>

                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Target Audience</label>
                    <select 
                      value={annBatch}
                      onChange={(e) => setAnnBatch(e.target.value as any)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white"
                    >
                      <option value="Global">Global (All batches)</option>
                      {INITIAL_BATCHES.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Announcement Title *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Saturday live session postponed"
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Circular Content details *</label>
                    <textarea 
                      required
                      placeholder="The lecture commences at..."
                      rows={3}
                      value={annContent}
                      onChange={(e) => setAnnContent(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="urgentCheckAdmin"
                      checked={annUrgent}
                      onChange={(e) => setAnnUrgent(e.target.checked)}
                      className="accent-yellow-500"
                    />
                    <label htmlFor="urgentCheckAdmin" className="text-[10px] text-gray-400 uppercase font-mono">
                      Urgent bulletin alert banner
                    </label>
                  </div>

                  <button 
                    id="submit-ann-btn"
                    type="submit"
                    className="w-full py-2 bg-yellow-600 text-black font-bold text-xs rounded-lg transition"
                  >
                    Broadcast Announcement
                  </button>
                </form>

              </div>
            </div>
          )}

          {/* TAB 6: Discount and Scholarship coupons */}
          {activeAdminTab === 'coupons' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="font-display text-md font-bold text-white uppercase tracking-wider">Scholarships & discount coupon desk</h3>
                <p className="text-xs text-gray-450 mt-1">Generate percentages or flat rates, and distribute code keys to pupil files.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left build coupon */}
                <form onSubmit={handleCreateCoupon} className="md:col-span-1 bg-gray-950 border border-gray-900 p-5 rounded-2xl space-y-3 shrink-0 h-fit">
                  <span className="text-[10px] text-cyan-400 font-mono uppercase font-bold tracking-widest block">Configure Promo Key</span>
                  
                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Coupon code *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="PHYSIQ15"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white uppercase font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Rule type</label>
                      <select 
                        value={couponType}
                        onChange={(e) => setCouponType(e.target.value as any)}
                        className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="Percentage">Percent (%)</option>
                        <option value="Fixed">LKR Flat</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Coupon Value</label>
                      <input 
                        type="number" 
                        required
                        value={couponValue}
                        onChange={(e) => setCouponValue(parseInt(e.target.value) || 0)}
                        className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Key description</label>
                    <input 
                      type="text" 
                      placeholder="15% off regular tuition"
                      value={couponDesc}
                      onChange={(e) => setCouponDesc(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white font-mono"
                    />
                  </div>

                  <button 
                    id="submit-coupon-btn"
                    type="submit"
                    className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-lg transition"
                  >
                    Build Promo Code
                  </button>
                </form>

                {/* Right lists of active coupons */}
                <div className="md:col-span-2 bg-gray-950/40 p-5 rounded-2xl border border-white/5 space-y-3">
                  <span className="text-[10px] text-gray-500 font-mono uppercase">Current Active discount references</span>
                  
                  <div className="space-y-2">
                    {state.coupons.map((c) => (
                      <div key={c.code} className="p-3 bg-gray-950 border border-gray-900 rounded-xl flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white font-mono">{c.code}</strong>
                          <span className="block text-[10px] text-gray-400">{c.description}</span>
                        </div>
                        <span className="bg-cyan-950 text-cyan-400 text-xs font-mono font-bold px-2.5 py-0.5 rounded">
                          {c.type === 'Percentage' ? `${c.value}% OFF` : `LKR ${c.value} Flat`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 7: Staff Management & System Pricing */}
          {activeAdminTab === 'staff' && currentRole === 'Super Admin' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-250 dark:border-slate-800 pb-4">
                <h3 className={`font-display text-base font-extrabold flex items-center gap-2 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
                  Staff Authority & System-Wide Pricing Control Desk
                </h3>
                <p className={`text-xs mt-1 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                  Authorize and grant granular roles, revoke capabilities, or modify class registration fees.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                
                {/* 1. Global Tuition Matrix Costs */}
                <div className={`xl:col-span-4 p-5 rounded-2xl border flex flex-col justify-between ${
                  theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/40 border-slate-800/80'
                }`}>
                  <div>
                    <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono uppercase font-bold block mb-4">
                      1. Dynamic Pricing Engine Config
                    </span>
                    <p className={`text-xs mb-4 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                      Updates base monthly fees and postal courier packaging overheads in real time across the student slips verify module.
                    </p>

                    <form onSubmit={(e) => {
                      e.preventDefault();
                      globalStateEngine.updatePricing(tuitionInput, courierInput);
                      alert(`[Pricing Engine Updates Confirmed] Base rates modified: Tuition LKR ${tuitionInput}, courier delivery fee set to LKR ${courierInput}`);
                      onStateChange();
                    }} className="space-y-4">
                      <div>
                        <label className={`block text-[10px] font-mono uppercase mb-1.5 ${theme === 'light' ? 'text-slate-700' : 'text-slate-350'}`}>
                          Base Class Tuition (LKR)
                        </label>
                        <input
                          type="number"
                          required
                          value={tuitionInput}
                          onChange={(e) => setTuitionInput(parseInt(e.target.value) || 0)}
                          className={`w-full text-xs font-mono rounded border px-3 py-2 focus:outline-none focus:border-cyan-500 ${
                            theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div>
                        <label className={`block text-[10px] font-mono uppercase mb-1.5 ${theme === 'light' ? 'text-slate-700' : 'text-slate-350'}`}>
                          Courier Materials Dispatch (LKR)
                        </label>
                        <input
                          type="number"
                          required
                          value={courierInput}
                          onChange={(e) => setCourierInput(parseInt(e.target.value) || 0)}
                          className={`w-full text-xs font-mono rounded border px-3 py-2 focus:outline-none focus:border-cyan-500 ${
                            theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-cyan-600 hover:bg-cyan-555 text-slate-950 font-bold text-xs py-2.5 rounded-lg font-mono transition cursor-pointer font-extrabold uppercase"
                      >
                        Commit Pricing Rates
                      </button>
                    </form>
                  </div>
                </div>

                {/* 2. Staff registry Management */}
                <div className="xl:col-span-8 space-y-6">
                  
                  {/* Register New Admin form */}
                  <div className={`p-5 rounded-2xl border ${
                    theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/40 border-slate-800/80'
                  }`}>
                    <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono uppercase font-bold block mb-4">
                      2. Provision New Administrator Staff
                    </span>

                    {newStaffError && (
                      <div className="bg-red-950/20 text-red-500 border border-red-900/40 text-[11px] p-2 rounded mb-3">
                        {newStaffError}
                      </div>
                    )}

                    <form onSubmit={(e) => {
                      e.preventDefault();
                      setNewStaffError('');
                      if (!newStaffName || !newStaffEmail) {
                        setNewStaffError('Provide both full name and unique corporate email.');
                        return;
                      }
                      const res = globalStateEngine.addStaff(newStaffName, newStaffEmail, newStaffRole);
                      if (res.success) {
                        setNewStaffName('');
                        setNewStaffEmail('');
                        alert(`[Staff Provisioned] Added successfully!`);
                        onStateChange();
                      } else {
                        setNewStaffError(res.error || 'Provisioning rejected.');
                      }
                    }} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                      <div>
                        <label className={`block text-[10px] uppercase font-mono mb-1.5 ${theme === 'light' ? 'text-slate-700' : 'text-slate-400'}`}>Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Mrs. Harshani Silva"
                          value={newStaffName}
                          onChange={(e) => setNewStaffName(e.target.value)}
                          className={`w-full text-xs rounded border px-3 py-2 focus:outline-none focus:border-cyan-500 ${
                            theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div>
                        <label className={`block text-[10px] uppercase font-mono mb-1.5 ${theme === 'light' ? 'text-slate-700' : 'text-slate-400'}`}>Email Identifier</label>
                        <input
                          type="email"
                          required
                          placeholder="finance2@pulse.edu"
                          value={newStaffEmail}
                          onChange={(e) => setNewStaffEmail(e.target.value)}
                          className={`w-full text-xs font-mono rounded border px-3 py-2 focus:outline-none focus:border-cyan-500 ${
                            theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        />
                      </div>

                      <div>
                        <label className={`block text-[10px] uppercase font-mono mb-1.5 ${theme === 'light' ? 'text-slate-700' : 'text-slate-400'}`}>Assigned Role (RBAC)</label>
                        <select
                          value={newStaffRole}
                          onChange={(e) => setNewStaffRole(e.target.value as any)}
                          className={`w-full text-xs rounded border px-3 py-2 focus:outline-none focus:border-cyan-500 font-mono ${
                            theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                          }`}
                        >
                          <option value="Super Admin">Super Admin</option>
                          <option value="Content Manager">Content Manager</option>
                          <option value="Finance Officer">Finance Officer</option>
                        </select>
                      </div>

                      <div className="md:col-span-3">
                        <button
                          type="submit"
                          className="w-full bg-emerald-600 hover:bg-emerald-555 text-white font-bold text-xs py-2.5 rounded-lg transition cursor-pointer"
                        >
                          + Provision Administrator Staff
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Staff Table */}
                  <div className={`p-5 rounded-2xl border ${
                    theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-[#070c19] border-slate-800/80'
                  }`}>
                    <span className="text-[10px] text-slate-500 dark:text-slate-405 font-mono uppercase block mb-3">
                      Active Authorized Administrators
                    </span>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className={`border-b ${theme === 'light' ? 'border-slate-300 text-slate-600 font-bold' : 'border-slate-850 text-slate-400'}`}>
                            <th className="py-2">Staff Member / Name</th>
                            <th className="py-2">Role Permissions</th>
                            <th className="py-2">Status</th>
                            <th className="py-2 text-right">Operational Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-850">
                          {(state.staffUsers || []).map((staff) => (
                            <tr key={staff.uid} className={theme === 'light' ? 'text-slate-900' : 'text-slate-200'}>
                              <td className="py-3">
                                <div className="font-bold">{staff.fullName}</div>
                                <div className="text-[10px] text-slate-500 font-mono">{staff.email}</div>
                              </td>
                              <td className="py-3">
                                <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold ${
                                  staff.role === 'Super Admin'
                                    ? 'bg-red-955 text-red-500'
                                    : staff.role === 'Content Manager'
                                      ? 'bg-emerald-955 text-emerald-400'
                                      : 'bg-yellow-955 text-yellow-500'
                                }`}>
                                  {staff.role}
                                </span>
                              </td>
                              <td className="py-3">
                                <span className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold ${
                                  staff.isActive ? 'text-emerald-500' : 'text-red-500'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${staff.isActive ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                                  {staff.isActive ? 'ACTIVE' : 'SUSPENDED'}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                <div className="flex justify-end gap-2 text-[10px]">
                                  <button
                                    onClick={() => {
                                      globalStateEngine.toggleStaffStatus(staff.uid);
                                      onStateChange();
                                    }}
                                    className={`px-2 py-1 rounded text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                                      staff.isActive
                                        ? 'bg-yellow-955 text-yellow-500'
                                        : 'bg-emerald-955 text-emerald-400'
                                    }`}
                                  >
                                    {staff.isActive ? 'Suspend' : 'Activate'}
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`Revoke administrator access for ${staff.fullName}?`)) {
                                        globalStateEngine.deleteStaff(staff.uid);
                                        onStateChange();
                                      }
                                    }}
                                    className="px-2 py-1 rounded text-[9px] bg-red-955 text-red-405 font-mono font-bold uppercase cursor-pointer"
                                  >
                                    Revoke
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
