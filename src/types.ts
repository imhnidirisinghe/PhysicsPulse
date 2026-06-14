/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BatchType = '2026 A/L Physics' | '2027 A/L Physics' | 'Revision Batch' | 'Paper Class Batch';

export type PaymentWorkflowStatus = 'Unpaid' | 'Receipt Uploaded' | 'Under Review' | 'Approved' | 'Rejected' | 'Expired';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  whatsapp?: string;
  examYear: string;
  batch: BatchType;
  barcodeId: string;
  createdAt: string;
  isVerified: boolean;
  isScholarship: boolean;
  scholarshipType?: 'Full' | '50% Discount' | '25% Discount' | 'None';
  manualCoupon?: string;
}

export interface VideoContent {
  id: string;
  title: string;
  youtubeId: string;
  durationString: string;
  week: number; // 1 to 4
  releaseDate: string; // ISO string or YYYY-MM-DD
  isExpired: boolean; // recordings available for 1 week
  googleDriveFileId?: string; // stored as dynamic asset abstraction
}

export interface PDFMaterial {
  id: string;
  title: string;
  googleDriveId: string; // Stored Drive ID
  fileSize: string;
  isDigitalFree: boolean;
  week: number;
}

export interface LiveSession {
  id: string;
  title: string;
  zoomLink: string;
  zoomMeetingId: string;
  zoomPassword?: string;
  scheduledTime: string; // ISO string Description
  isActive: boolean; // displays pulsing red badge
  batch: BatchType;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  week: number;
  maxPoints: number;
  pdfUrl?: string; // Question paper
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentBarcodeId: string;
  studentName: string;
  submittedAt: string;
  fileUrl: string; // PDF or Image file path simulated
  fileName: string;
  fileSize: string;
  status: 'Submitted' | 'Graded';
  grade?: number; // e.g., 85
  feedback?: string; // teacher comments
}

export interface ExtensionRequest {
  id: string;
  studentBarcodeId: string;
  studentName: string;
  weekNumber: number;
  recordingId: string;
  recordingTitle: string;
  reason: string;
  requestedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  outcomeDate?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  targetBatch: 'Global' | BatchType;
  isUrgentBanner: boolean;
  publishedAt: string;
}

export interface PaymentReceipt {
  id: string;
  studentBarcodeId: string;
  studentName: string;
  studentEmail: string;
  batch: BatchType;
  month: string; // e.g., "June 2026"
  amount: number; // in LKR
  referenceCode: string; // unique reference (must match barcodeId)
  receiptFileUrl: string; // simulated path
  tuteDelivery: 'Digital PDF' | 'Courier Delivery';
  uploadedAt: string;
  status: PaymentWorkflowStatus;
  rejectionReason?: string;
}

export interface AnnouncementCenter {
  id: string;
  studentBarcodeId: string;
  title: string;
  message: string;
  sentAt: string;
  read: boolean;
  type: 'Payment' | 'System' | 'Content' | 'Extension' | 'General';
}

export interface DiscountCoupon {
  code: string;
  type: 'Percentage' | 'Fixed';
  value: number; // percentage or LKR amount
  description: string;
  isActive: boolean;
}

export type UserRole = 'Super Admin' | 'Content Manager' | 'Finance Officer' | 'Student';

export interface StaffProfile {
  uid: string;
  fullName: string;
  email: string;
  role: 'Super Admin' | 'Content Manager' | 'Finance Officer';
  isActive: boolean;
}

// Global Application State stored in LocalStorage for persistence
export interface AppGlobalState {
  users: UserProfile[];
  staffUsers: StaffProfile[];
  activeAdminRole: 'Super Admin' | 'Content Manager' | 'Finance Officer';
  currentStudent: UserProfile | null;
  isAdminMode: boolean;
  payments: PaymentReceipt[];
  extensionRequests: ExtensionRequest[];
  announcements: Announcement[];
  submissions: AssignmentSubmission[];
  notifications: AnnouncementCenter[];
  coupons: DiscountCoupon[];
  baseTuitionPrice?: number;
  baseCourierPrice?: number;
}
