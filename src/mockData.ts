/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  UserProfile, 
  PaymentReceipt, 
  ExtensionRequest, 
  Announcement, 
  Assignment, 
  AssignmentSubmission, 
  AnnouncementCenter, 
  DiscountCoupon,
  BatchType,
  LiveSession,
  StaffProfile
} from './types';

export const INITIAL_STAFF: StaffProfile[] = [
  { uid: 'stf-001', fullName: 'Professor Rohan (Super)', email: 'superadmin@pulse.edu', role: 'Super Admin', isActive: true },
  { uid: 'stf-002', fullName: 'Dr. Sajith (Content)', email: 'content@pulse.edu', role: 'Content Manager', isActive: true },
  { uid: 'stf-003', fullName: 'Mrs. Nayanangani (Finance)', email: 'finance@pulse.edu', role: 'Finance Officer', isActive: true }
];

// Helper to format ISO dates relative to current date (2026-06-14T03:50:29-07:00)
const SIMULATION_CURRENT_DATE = new Date('2026-06-14T03:50:29-07:00');

function getRelativeDateString(daysOffset: number): string {
  const date = new Date(SIMULATION_CURRENT_DATE);
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

// Initial Base Setup data
export const INITIAL_BATCHES: BatchType[] = [
  '2026 A/L Physics',
  '2027 A/L Physics',
  'Revision Batch',
  'Paper Class Batch'
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Urgent: Seminar Schedule Correction',
    content: 'The live class scheduled for this Saturday has been shifted from 8:00 AM to 9:30 AM Sri Lankan time due to scheduled maintenance. Check your dashboard for zoom instructions!',
    targetBatch: 'Global',
    isUrgentBanner: true,
    publishedAt: getRelativeDateString(-2)
  },
  {
    id: 'ann-2',
    title: 'Term Exam 02 MCQ Discussion',
    content: 'Full video solutions for the MCQ section are now visible in Week 1. Make sure to download the PDF worksheet and attempt the questions before watching.',
    targetBatch: '2026 A/L Physics',
    isUrgentBanner: false,
    publishedAt: getRelativeDateString(-5)
  },
  {
    id: 'ann-3',
    title: 'New Revision Guide uploaded and shipped',
    content: 'For revision students who requested Courier Delivery, your tracking numbers are updated under payment settings. Ensure you have your receipts approved to unlock this week’s PDFs.',
    targetBatch: 'Revision Batch',
    isUrgentBanner: false,
    publishedAt: getRelativeDateString(-1)
  }
];

export const INITIAL_COUPONS: DiscountCoupon[] = [
  { code: 'PHYSIQ20', type: 'Percentage', value: 20, description: '20% off monthly tuition fee', isActive: true },
  { code: 'SCHOL50', type: 'Percentage', value: 50, description: '50% scholarship coupon', isActive: true },
  { code: 'FIX500', type: 'Fixed', value: 500, description: '500 LKR flat discount on tuition or materials', isActive: true }
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    title: 'Electromagnetic Induction & Lenz’s Law Challenge',
    description: 'Answer all 5 structured essay questions based on magnetic flux leakage. Submit your scanned answers as a single PDF.',
    dueDate: getRelativeDateString(2),
    week: 1,
    maxPoints: 100
  },
  {
    id: 'asg-2',
    title: 'Thermodynamics & Heat Radiators',
    description: 'Solve Section B questions from the 2024 Edexcel Past Paper. Calculate efficiency of heat cycles given the PV coordinates.',
    dueDate: getRelativeDateString(-4),
    week: 2,
    maxPoints: 100
  }
];

// Content Data generators by Batch
export function getVODsForBatch(batch: BatchType) {
  return [
    {
      id: 'vod-1',
      title: 'Week 1: Electromagnetic Fields & Flux Linkage (Part 1)',
      youtubeId: 'qA163mUMu6A', // example physics educational youtube id
      durationString: '2h 15m',
      week: 1,
      releaseDate: getRelativeDateString(-10),
      isExpired: true, // Mock expired (since > 7 days old)
      googleDriveFileId: '1x6A7B_drive_field_id_992'
    },
    {
      id: 'vod-2',
      title: 'Week 2: Lenz’s Law Demonstrations & Eddy Currents',
      youtubeId: 'M7lc1UVf-VE',
      durationString: '1h 50m',
      week: 2,
      releaseDate: getRelativeDateString(-5),
      isExpired: false, // active
      googleDriveFileId: '1x6A7B_drive_field_id_114'
    },
    {
      id: 'vod-3',
      title: 'Week 3: Alternating Current Circuits & Impedance Vectors',
      youtubeId: 'S_Qz7uD_7lU',
      durationString: '2h 40m',
      week: 3,
      releaseDate: getRelativeDateString(-1),
      isExpired: false,
      googleDriveFileId: '1x6A7B_drive_field_id_812'
    },
    {
      id: 'vod-4',
      title: 'Week 4: Electric Machinery & Transformer Turn Ratios',
      youtubeId: 'S_Qz7uD_7lU',
      durationString: '2h 10m',
      week: 4,
      releaseDate: getRelativeDateString(4), // Future scheduled release
      isExpired: false,
      googleDriveFileId: '1x6A7B_drive_field_id_128'
    }
  ];
}

export function getPDFsForBatch(batch: BatchType) {
  return [
    {
      id: 'pdf-1',
      title: 'Coursebook 08: Magnetic Induction Explanatory Notes',
      googleDriveId: '1A987b_drive_pdf_id_01',
      fileSize: '4.8 MB',
      isDigitalFree: true,
      week: 1
    },
    {
      id: 'pdf-2',
      title: 'Worksheet 12: Complex AC Vector Calculus & Phasors',
      googleDriveId: '1A987b_drive_pdf_id_02',
      fileSize: '1.2 MB',
      isDigitalFree: true,
      week: 2
    },
    {
      id: 'pdf-3',
      title: 'Past Questions compilation: 2018-2024 Magnetic Fields',
      googleDriveId: '1A987b_drive_pdf_id_03',
      fileSize: '7.4 MB',
      isDigitalFree: true,
      week: 3
    }
  ];
}

export const INITIAL_LIVE_SESSIONS: LiveSession[] = [
  {
    id: 'live-1',
    title: 'Live Interactive Session: Alternating Currents Q&A',
    zoomLink: 'https://zoom.us/j/98471928373?pwd=PHY_PULSE_QA',
    zoomMeetingId: '984 7192 8373',
    zoomPassword: 'PULSE',
    scheduledTime: 'Starts at 04:00 PM (LKR/SLT)',
    isActive: true,
    batch: '2026 A/L Physics'
  },
  {
    id: 'live-2',
    title: 'Structured Essay Paper Revision Core Class',
    zoomLink: 'https://zoom.us/j/812239458?pwd=REVISION_CLASS',
    zoomMeetingId: '812 239 458',
    zoomPassword: 'REVIS',
    isActive: false,
    scheduledTime: 'Wednesday at 06:00 PM',
    batch: 'Revision Batch'
  }
];

// Default Students pre-created for demo
export const INITIAL_STUDENTS: UserProfile[] = [
  {
    uid: 'std-2026-001',
    fullName: 'Nethmin Idirisinghe',
    email: 'nethminaidirisinghe@gmail.com',
    whatsapp: '+94771234567',
    examYear: '2026',
    batch: '2026 A/L Physics',
    barcodeId: '2026-PHY-8492',
    createdAt: getRelativeDateString(-30),
    isVerified: true,
    isScholarship: false,
    scholarshipType: 'None'
  },
  {
    uid: 'std-2027-002',
    fullName: 'Ruvini Perera',
    email: 'ruvini.perera@example.com',
    whatsapp: '+94719988223',
    examYear: '2027',
    batch: '2027 A/L Physics',
    barcodeId: '2027-PHY-1294',
    createdAt: getRelativeDateString(-20),
    isVerified: true,
    isScholarship: true,
    scholarshipType: '50% Discount'
  },
  {
    uid: 'std-rev-003',
    fullName: 'Kamal Silva',
    email: 'kamal@example.com',
    whatsapp: '+94701239845',
    examYear: '2026',
    batch: 'Revision Batch',
    barcodeId: '2026-REV-3049',
    createdAt: getRelativeDateString(-40),
    isVerified: true,
    isScholarship: false,
    scholarshipType: 'None'
  },
  {
    uid: 'std-pub-004',
    fullName: 'Aruni de Alwis',
    email: 'aruni@example.com',
    whatsapp: '',
    examYear: '2026',
    batch: '2026 A/L Physics',
    barcodeId: '2026-PHY-9582',
    createdAt: getRelativeDateString(-4),
    isVerified: false, // Needs Verification Demo!
    isScholarship: false,
    scholarshipType: 'None'
  }
];

// Pre-seeded payments
export const INITIAL_PAYMENTS: PaymentReceipt[] = [
  {
    id: 'pay-001',
    studentBarcodeId: '2026-PHY-8492',
    studentName: 'Nethmin Idirisinghe',
    studentEmail: 'nethminaidirisinghe@gmail.com',
    batch: '2026 A/L Physics',
    month: 'June 2026',
    amount: 3200, // 3000 + 200 Courier Delivery
    referenceCode: '2026-PHY-8492',
    receiptFileUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500', // Mock receipt image placeholder
    tuteDelivery: 'Courier Delivery',
    uploadedAt: getRelativeDateString(-8),
    status: 'Approved'
  },
  {
    id: 'pay-002',
    studentBarcodeId: '2027-PHY-1294',
    studentName: 'Ruvini Perera',
    studentEmail: 'ruvini.perera@example.com',
    batch: '2027 A/L Physics',
    month: 'June 2026',
    amount: 1500, // 3000 * 50% discount
    referenceCode: '2027-PHY-1294',
    receiptFileUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500',
    tuteDelivery: 'Digital PDF',
    uploadedAt: getRelativeDateString(-2),
    status: 'Under Review'
  },
  {
    id: 'pay-003',
    studentBarcodeId: '2026-REV-3049',
    studentName: 'Kamal Silva',
    studentEmail: 'kamal@example.com',
    batch: 'Revision Batch',
    month: 'June 2026',
    amount: 3000,
    referenceCode: '2026-REV-3049',
    receiptFileUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500',
    tuteDelivery: 'Digital PDF',
    uploadedAt: getRelativeDateString(-12),
    status: 'Expired' // Pre-existing expired
  }
];

// Pre-seeded submissions
export const INITIAL_SUBISSIONS: AssignmentSubmission[] = [
  {
    id: 'sub-001',
    assignmentId: 'asg-2',
    studentBarcodeId: '2026-PHY-8492',
    studentName: 'Nethmin Idirisinghe',
    submittedAt: getRelativeDateString(-5),
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    fileName: 'Nethmin_Thermodynamics_Ans_Week2.pdf',
    fileSize: '2.1 MB',
    status: 'Graded',
    grade: 92,
    feedback: 'Excellent integration of thermal entropy differentials! Well organized diagrams.'
  }
];

// Pre-seeded extensions
export const INITIAL_EXTENSIONS: ExtensionRequest[] = [
  {
    id: 'ext-001',
    studentBarcodeId: '2026-PHY-8492',
    studentName: 'Nethmin Idirisinghe',
    weekNumber: 1,
    recordingId: 'vod-1',
    recordingTitle: 'Week 1: Electromagnetic Fields & Flux Linkage (Part 1)',
    reason: 'I joined Physics Pulse in the middle of Week 2 and need to cover critical core syllabus gaps before the next school test.',
    requestedAt: getRelativeDateString(-2),
    status: 'Pending'
  }
];

// Notification History
export const INITIAL_NOTIFICATIONS: AnnouncementCenter[] = [
  {
    id: 'not-001',
    studentBarcodeId: '2026-PHY-8492',
    title: 'Registration Approved!',
    message: 'Welcome to Physics Pulse. Your Unique Barcode ID is 2026-PHY-8492. Do not share your password with anyone.',
    sentAt: getRelativeDateString(-30),
    read: true,
    type: 'System'
  },
  {
    id: 'not-002',
    studentBarcodeId: '2026-PHY-8492',
    title: 'Receipt Successfully Verified',
    message: 'Your payment receipt reference 2026-PHY-8492 for June 2026 has been approved. Digital files are unlocked and your courier package is ready to pack.',
    sentAt: getRelativeDateString(-8),
    read: false,
    type: 'Payment'
  }
];

// Global State Class Helper with LocalStorage synchronizer
export class PhysicsPulseStateEngine {
  private static STORAGE_KEY = 'PHYSICS_PULSE_GLOBAL_STATE';

  // State keys
  private state = {
    users: [] as UserProfile[],
    staffUsers: [] as StaffProfile[],
    activeAdminRole: 'Super Admin' as 'Super Admin' | 'Content Manager' | 'Finance Officer',
    baseTuitionPrice: 3000,
    baseCourierPrice: 200,
    currentStudent: null as UserProfile | null,
    isAdminMode: false,
    payments: [] as PaymentReceipt[],
    extensionRequests: [] as ExtensionRequest[],
    announcements: [] as Announcement[],
    submissions: [] as AssignmentSubmission[],
    notifications: [] as AnnouncementCenter[],
    coupons: [] as DiscountCoupon[],
    activeMonthName: 'June 2026', // Editable simulation parameter
    simulatedCurrentDay: 14 // We start at June 14, standard lockout on 7th is active!
  };

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      const serialized = localStorage.getItem(PhysicsPulseStateEngine.STORAGE_KEY);
      if (serialized) {
        this.state = JSON.parse(serialized);
        
        // Auto-migrate or seed missing fields for backwards compatibility
        if (!this.state.staffUsers || this.state.staffUsers.length === 0) {
          this.state.staffUsers = [...INITIAL_STAFF];
        }
        if (!this.state.activeAdminRole) {
          this.state.activeAdminRole = 'Super Admin';
        }
        if (this.state.baseTuitionPrice === undefined) {
          this.state.baseTuitionPrice = 3000;
        }
        if (this.state.baseCourierPrice === undefined) {
          this.state.baseCourierPrice = 200;
        }
      } else {
        // First-time seed
        this.state.users = [...INITIAL_STUDENTS];
        this.state.staffUsers = [...INITIAL_STAFF];
        this.state.activeAdminRole = 'Super Admin';
        this.state.baseTuitionPrice = 3000;
        this.state.baseCourierPrice = 200;
        this.state.payments = [...INITIAL_PAYMENTS];
        this.state.extensionRequests = [...INITIAL_EXTENSIONS];
        this.state.announcements = [...INITIAL_ANNOUNCEMENTS];
        this.state.submissions = [...INITIAL_SUBISSIONS];
        this.state.notifications = [...INITIAL_NOTIFICATIONS];
        this.state.coupons = [...INITIAL_COUPONS];
        this.state.currentStudent = null; // defaults to logged out / landing page
        this.state.isAdminMode = false;
        this.saveState();
      }
    } catch (e) {
      console.error("Error reading storage, initializing with scratch seed", e);
    }
  }

  public saveState() {
    try {
      localStorage.setItem(PhysicsPulseStateEngine.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error("Error committing state", e);
    }
  }

  public addStaff(fullName: string, email: string, role: 'Super Admin' | 'Content Manager' | 'Finance Officer'): { success: boolean; error?: string } {
    const exists = this.state.staffUsers.find(s => s.email.toLowerCase() === email.toLowerCase().trim());
    if (exists) {
      return { success: false, error: 'Staff email already registered as administrator.' };
    }
    const newStaff: StaffProfile = {
      uid: `stf-gen-${Date.now()}`,
      fullName,
      email: email.trim(),
      role,
      isActive: true
    };
    this.state.staffUsers.push(newStaff);
    this.saveState();
    return { success: true };
  }

  public toggleStaffStatus(uid: string) {
    const staff = this.state.staffUsers.find(s => s.uid === uid);
    if (staff) {
      staff.isActive = !staff.isActive;
      this.saveState();
    }
  }

  public deleteStaff(uid: string) {
    this.state.staffUsers = this.state.staffUsers.filter(s => s.uid !== uid);
    this.saveState();
  }

  public updatePricing(tuition: number, courier: number) {
    this.state.baseTuitionPrice = tuition;
    this.state.baseCourierPrice = courier;
    this.saveState();
  }

  public updateActiveAdminRole(role: 'Super Admin' | 'Content Manager' | 'Finance Officer') {
    this.state.activeAdminRole = role;
    this.saveState();
  }

  public getState() {
    return this.state;
  }

  // Auth Operations
  public registerUser(name: string, email: string, whatsapp: string, examYear: string, batch: BatchType, passwordHash: string): { success: boolean; error?: string; user?: UserProfile } {
    // Check duplication
    const duplicate = this.state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (duplicate) {
      return { success: false, error: 'Email already registered. Try logging in or use standard password recovery.' };
    }

    // Barcode auto generation: 2026-PHY-xxxx
    const randId = Math.floor(1000 + Math.random() * 9000);
    const codePrefix = batch.includes('Revision') ? 'REV' : 'PHY';
    const barcodeId = `${examYear}-${codePrefix}-${randId}`;

    const newUser: UserProfile = {
      uid: `std-gen-${Date.now()}`,
      fullName: name,
      email: email,
      whatsapp: whatsapp || undefined,
      examYear,
      isVerified: false, // Must verify OTP!
      batch,
      barcodeId,
      createdAt: new Date().toISOString().split('T')[0],
      isScholarship: false,
      scholarshipType: 'None'
    };

    this.state.users.push(newUser);
    this.saveState();
    return { success: true, user: newUser };
  }

  public verifyOTP(email: string, enteredOtp: string, expectedOtp: string): { success: boolean } {
    if (enteredOtp === expectedOtp && expectedOtp !== '') {
      const user = this.state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user) {
        user.isVerified = true;
        this.saveState();
        return { success: true };
      }
    }
    return { success: false };
  }

  public loginUser(barcodeId: string): { success: boolean; error?: string; user?: UserProfile } {
    const user = this.state.users.find(u => u.barcodeId.trim().toUpperCase() === barcodeId.trim().toUpperCase());
    if (!user) {
      return { success: false, error: 'Barcode ID not found. Ensure you are typing the complete formatted identifier (e.g. 2026-PHY-8492).' };
    }
    if (!user.isVerified) {
      return { success: false, error: 'Account registered but unverified. Please enter OTP sent to your primary email address.' };
    }
    this.state.currentStudent = user;
    this.saveState();
    return { success: true, user };
  }

  public logout() {
    this.state.currentStudent = null;
    this.saveState();
  }

  // Payment Operations
  public submitPayment(barcodeId: string, amount: number, courier: boolean, receiptFileUrl: string): PaymentReceipt {
    const user = this.state.users.find(u => u.barcodeId === barcodeId);
    if (!user) throw new Error("Student profile invalid");

    const newPayment: PaymentReceipt = {
      id: `pay-gen-${Date.now()}`,
      studentBarcodeId: user.barcodeId,
      studentName: user.fullName,
      studentEmail: user.email,
      batch: user.batch,
      month: this.state.activeMonthName,
      amount,
      referenceCode: user.barcodeId,
      receiptFileUrl: receiptFileUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500',
      tuteDelivery: courier ? 'Courier Delivery' : 'Digital PDF',
      uploadedAt: new Date().toISOString().split('T')[0],
      status: 'Receipt Uploaded'
    };

    // Remove older review or reject payments for the same month to prevent overlap
    this.state.payments = this.state.payments.filter(p => !(p.studentBarcodeId === barcodeId && p.month === this.state.activeMonthName));
    this.state.payments.push(newPayment);

    // Create system notification
    this.addNotification(barcodeId, 'Payment Receipt Uploaded', `Your bank receipt has been successfully received for verification under ${this.state.activeMonthName}. The admins will review manually within 24 hours.`, 'Payment');

    this.saveState();
    return newPayment;
  }

  // Helper to add simulated internal notifications
  public addNotification(barcodeId: string, title: string, message: string, type: AnnouncementCenter['type']) {
    const newNotif: AnnouncementCenter = {
      id: `not-gen-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      studentBarcodeId: barcodeId,
      title,
      message,
      sentAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      read: false,
      type
    };
    this.state.notifications.unshift(newNotif);
    this.saveState();
  }

  // Admin Actions
  public processReceipt(paymentId: string, action: 'Approve' | 'Reject', reason?: string) {
    const payment = this.state.payments.find(p => p.id === paymentId);
    if (payment) {
      payment.status = action === 'Approve' ? 'Approved' : 'Rejected';
      if (reason) payment.rejectionReason = reason;

      const title = action === 'Approve' ? 'Payment Approved!' : 'Payment Upload Rejected';
      const msg = action === 'Approve' 
        ? `Great news! Your voucher reference for ${payment.month} has been approved. Content is fully unlocked!`
        : `Your payment validation was declined by admin. Reason: ${reason || 'Invalid reference or incomplete slip screenshot'}. Please re-submit correctly.`;
      
      this.addNotification(payment.studentBarcodeId, title, msg, 'Payment');
      this.saveState();
    }
  }

  public processExtension(requestId: string, action: 'Approved' | 'Rejected') {
    const req = this.state.extensionRequests.find(r => r.id === requestId);
    if (req) {
      req.status = action;
      req.outcomeDate = new Date().toISOString().split('T')[0];

      const title = action === 'Approved' ? 'VOD Extension Granted' : 'Extension Request Declined';
      const msg = action === 'Approved'
        ? `Your request to prolong Week ${req.weekNumber} video access in the ${req.recordingTitle} recording has been approved. You have 7 days starting today.`
        : `Management declined your recent extension argument. For extreme medical or family emergencies, support can be reached directly via WhatsApp.`;
      
      this.addNotification(req.studentBarcodeId, title, msg, 'Extension');
      this.saveState();
    }
  }

  public submitAssignment(assignmentId: string, barcodeId: string, fileName: string, fileSize: string) {
    const student = this.state.users.find(u => u.barcodeId === barcodeId);
    if (!student) return;

    const newSub: AssignmentSubmission = {
      id: `sub-gen-${Date.now()}`,
      assignmentId,
      studentBarcodeId: barcodeId,
      studentName: student.fullName,
      submittedAt: new Date().toISOString().slice(0, 10),
      fileUrl: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500', // Mock link
      fileName,
      fileSize,
      status: 'Submitted'
    };

    this.state.submissions = this.state.submissions.filter(s => !(s.assignmentId === assignmentId && s.studentBarcodeId === barcodeId));
    this.state.submissions.push(newSub);

    this.addNotification(barcodeId, 'Assignment Submitted', `Your file "${fileName}" was successfully submitted. Feedback will be logged once evaluation finishes.`, 'Content');
    this.saveState();
  }

  public gradeSubmission(submissionId: string, grade: number, feedback: string) {
    const sub = this.state.submissions.find(s => s.id === submissionId);
    if (sub) {
      sub.status = 'Graded';
      sub.grade = grade;
      sub.feedback = feedback;

      this.addNotification(sub.studentBarcodeId, 'Assignment Evaluated', `Your submission for assignment has been graded: ${grade}/100. Feedback: "${feedback}".`, 'Content');
      this.saveState();
    }
  }

  public addAnnouncement(title: string, content: string, batch: 'Global' | BatchType, urgent: boolean) {
    const newAnn: Announcement = {
      id: `ann-gen-${Date.now()}`,
      title,
      content,
      targetBatch: batch,
      isUrgentBanner: urgent,
      publishedAt: new Date().toISOString().split('T')[0]
    };
    this.state.announcements.unshift(newAnn);

    // Notify targeted students
    const targetStudents = this.state.users.filter(u => batch === 'Global' || u.batch === batch);
    targetStudents.forEach(st => {
      this.addNotification(st.barcodeId, urgent ? 'Urgent Alert published' : 'New Batch Circular', title, 'General');
    });

    this.saveState();
  }

  public deleteAnnouncement(id: string) {
    this.state.announcements = this.state.announcements.filter(a => a.id !== id);
    this.saveState();
  }

  public addCoupon(code: string, type: 'Percentage' | 'Fixed', value: number, desc: string) {
    const newC: DiscountCoupon = {
      code: code.trim().toUpperCase(),
      type,
      value,
      description: desc,
      isActive: true
    };
    this.state.coupons.push(newC);
    this.saveState();
  }

  public requestExtension(barcodeId: string, weekNum: number, recordingId: string, titleName: string, reason: string) {
    const student = this.state.users.find(u => u.barcodeId === barcodeId);
    if (!student) return;

    const newReq: ExtensionRequest = {
      id: `ext-gen-${Date.now()}`,
      studentBarcodeId: barcodeId,
      studentName: student.fullName,
      weekNumber: weekNum,
      recordingId,
      recordingTitle: titleName,
      reason,
      requestedAt: new Date().toISOString().split('T')[0],
      status: 'Pending'
    };

    this.state.extensionRequests.push(newReq);
    this.saveState();
  }
}

// Instantiate Global Single instance for consistent state access
export const globalStateEngine = new PhysicsPulseStateEngine();
