/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Calendar, Receipt, ShieldAlert, Award, User, RefreshCw, Mail } from 'lucide-react';
import { globalStateEngine } from '../mockData';
import { UserProfile, PaymentWorkflowStatus } from '../types';

interface LiveSimulationControlProps {
  theme?: 'light' | 'dark';
  onStateChange: () => void;
  mockOtp: string;
}

export default function LiveSimulationControl({ theme, onStateChange, mockOtp }: LiveSimulationControlProps) {
  const [isOpen, setIsOpen] = useState(false);
  const state = globalStateEngine.getState();
  const currentStudent = state.currentStudent;

  const handleResetStorage = () => {
    localStorage.removeItem('PHYSICS_PULSE_GLOBAL_STATE');
    window.location.reload();
  };

  const setSimulatedDay = (day: number) => {
    state.simulatedCurrentDay = day;
    globalStateEngine.saveState();
    onStateChange();
  };

  const changeCurrentUserPaymentStatus = (status: PaymentWorkflowStatus) => {
    if (!currentStudent) return;
    
    // Find or create payment for of the active month
    let payment = state.payments.find(p => p.studentBarcodeId === currentStudent.barcodeId && p.month === state.activeMonthName);
    
    if (payment) {
      payment.status = status;
    } else {
      payment = {
        id: `pay-sim-${Date.now()}`,
        studentBarcodeId: currentStudent.barcodeId,
        studentName: currentStudent.fullName,
        studentEmail: currentStudent.email,
        batch: currentStudent.batch,
        month: state.activeMonthName,
        amount: 3000,
        referenceCode: currentStudent.barcodeId,
        receiptFileUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500',
        tuteDelivery: 'Digital PDF',
        uploadedAt: new Date().toISOString().split('T')[0],
        status: status
      };
      state.payments.push(payment);
    }
    
    // Push a notification about the simulation tweak
    globalStateEngine.addNotification(
      currentStudent.barcodeId,
      `Simulated Payment Change`,
      `Your current month payment status has been modified to ${status} via the live controller.`,
      'Payment'
    );
    
    globalStateEngine.saveState();
    onStateChange();
  };

  const changeScholarship = (type: UserProfile['scholarshipType']) => {
    if (!currentStudent) return;
    currentStudent.scholarshipType = type;
    currentStudent.isScholarship = type !== 'None';
    globalStateEngine.saveState();
    onStateChange();
  };

  const toggleAdmin = () => {
    state.isAdminMode = !state.isAdminMode;
    // Log out student if going admin to keep clean or vice versa as convenient
    globalStateEngine.saveState();
    onStateChange();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 font-sans" id="simulation-tester-panel">
      {/* Floating Toggle Button */}
      <button
        id="sim-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 text-white font-medium px-4 py-3 rounded-full shadow-2xl transition duration-300 border border-cyan-400/30 cursor-pointer"
      >
        <Sparkles className="w-5 h-5 animate-pulse text-cyan-200" />
        <span className="text-sm font-semibold tracking-wide">LMS Demo Controller</span>
      </button>

      {/* Expanded Controls Card */}
      {isOpen && (
        <div 
          id="sim-control-card"
          className="absolute bottom-16 right-0 w-80 md:w-96 bg-slate-950/90 border border-slate-800 text-slate-100 rounded-2xl shadow-2xl p-5 overflow-hidden backdrop-blur-xl animate-fade-in-up"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 flex items-center gap-2 font-display">
              <Sparkles className="w-4 h-4 text-cyan-400" /> Live Simulation Toggles
            </h3>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-slate-900 border border-slate-800 cursor-pointer"
            >
              Hide
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-4 leading-relaxed bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
            Use this panel to fast-forward time to test <strong>lockouts</strong>, auto-approve students, or verify OTP codes instantly.
          </p>

          <div className="space-y-4">
            {/* Simulation Calendar Date */}
            <div>
              <label className="text-xs text-cyan-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Calendar className="w-3.5 h-3.5" /> Calendar Date & Paywall Rules
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="btn-day-3"
                  onClick={() => setSimulatedDay(3)}
                  className={`px-3 py-1.5 text-xs rounded-lg border transition font-medium cursor-pointer ${
                    state.simulatedCurrentDay <= 7
                      ? 'bg-emerald-950/85 border-emerald-550 text-emerald-300'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Day 3 (Grace Period Active)
                </button>
                <button
                  id="btn-day-14"
                  onClick={() => setSimulatedDay(14)}
                  className={`px-3 py-1.5 text-xs rounded-lg border transition font-medium cursor-pointer ${
                    state.simulatedCurrentDay > 7
                      ? 'bg-red-950/85 border-red-550 text-red-300 animate-pulse-subtle'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Day 14 (Hard Lockout Active)
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {state.simulatedCurrentDay <= 7 
                  ? "✓ Grace Period is active: Students can watch recordings/VODs even if Unpaid."
                  : "⚠ Post-7th Lockout triggered: Students without an Approved receipt hit the paywall."}
              </p>
            </div>

            {/* active user state modifier */}
            {currentStudent ? (
              <div className="border-t border-slate-800 pt-3">
                <label className="text-xs text-cyan-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <User className="w-3.5 h-3.5" /> Student: {currentStudent.fullName}
                </label>
                
                {/* Payment Override */}
                <div className="mb-3">
                  <span className="text-[11px] text-slate-400 block mb-1">Set Month Payment Status:</span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['Approved', 'Under Review', 'Unpaid'] as PaymentWorkflowStatus[]).map((st) => {
                      // get state
                      const pay = state.payments.find(p => p.studentBarcodeId === currentStudent.barcodeId && p.month === state.activeMonthName);
                      const isCurrent = pay ? pay.status === st : (st === 'Unpaid');
                      return (
                        <button
                          key={st}
                          id={`btn-set-pay-${st}`}
                          onClick={() => changeCurrentUserPaymentStatus(st)}
                          className={`px-2 py-1 text-[10px] rounded transition cursor-pointer font-medium ${
                            isCurrent
                              ? 'bg-cyan-900/60 border border-cyan-500 text-cyan-100'
                              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scholarship Override */}
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Scholarship Type:</span>
                  <div className="grid grid-cols-4 gap-1">
                    {(['None', 'Full', '50% Discount', '25% Discount'] as UserProfile['scholarshipType'][]).map((sch) => {
                      const isCurrent = currentStudent.scholarshipType === sch;
                      return (
                        <button
                          key={sch}
                          onClick={() => changeScholarship(sch)}
                          className={`px-1 py-1 text-[9px] rounded transition cursor-pointer font-medium ${
                            isCurrent
                              ? 'bg-emerald-950/80 border border-emerald-500 text-emerald-100'
                              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {sch?.replace('% Discount', '%')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="border-t border-slate-800 pt-3 bg-slate-900/30 p-2 rounded-lg border border-slate-800">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> No student logged in.
                </span>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Register or login under the landing page to enable contextual overrides.
                </p>
              </div>
            )}

            {/* Email OTP Interceptor box */}
            {mockOtp && (
              <div className="border-t border-slate-800 pt-3 bg-slate-900 p-2.5 rounded-lg border border-cyan-850">
                <label className="text-[11px] text-yellow-400 font-bold flex items-center gap-1.5 uppercase">
                  <Mail className="w-3.5 h-3.5" /> Simulated Mail OTP Interceptor
                </label>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-mono select-all bg-black/60 px-2 py-1 rounded border border-slate-800">
                    {mockOtp}
                  </span>
                  <span className="text-[9px] text-slate-400">Copy & Paste to verify!</span>
                </div>
              </div>
            )}

            {/* Actions Footer */}
            <div className="border-t border-slate-800 pt-3 flex items-center justify-between gap-2">
              <button
                id="btn-toggle-admin-role"
                onClick={toggleAdmin}
                className="w-1/2 flex items-center justify-center gap-1 text-[11px] bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-medium py-1.5 px-3 rounded-lg transition cursor-pointer"
              >
                <Award className="w-3.5 h-3.5 text-yellow-500" />
                {state.isAdminMode ? "Leave Admin" : "Enter Admin Panel"}
              </button>

              <button
                id="btn-reset-storage"
                onClick={handleResetStorage}
                className="w-1/2 flex items-center justify-center gap-1 text-[11px] bg-red-950/50 hover:bg-red-900/50 border border-red-900/40 text-red-350 font-bold py-1.5 px-3 rounded-lg transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                Reset Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
