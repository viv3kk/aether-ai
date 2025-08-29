import {
  MessageCircle,
  CheckCircle,
  XCircle,
  FileWarning,
  FileCheck,
  AlertCircle,
  LogIn,
  ClipboardCheck,
  LogOut,
  LucideIcon,
} from "lucide-react";

export type NotificationType =
  | "BOOKING_CHAT_RENTER_MESSAGE"
  | "BOOKING_CHAT_HOST_MESSAGE"
  | "BOOKING_CONFIRMED"
  | "BOOKING_DOCUMENT_REJECTED"
  | "BOOKING_DOCUMENT_MISSING"
  | "BOOKING_DOCUMENT_APPROVED"
  | "BOOKING_DOCUMENT_ACTION_REQUIRED"
  | "BOOKING_CHECK_IN_REQUIRED"
  | "BOOKING_CHECK_IN_DONE"
  | "BOOKING_CHECK_OUT_DONE";

export interface NotificationMeta {
  icon: LucideIcon;
  className: string;
  getPath?: (relativeId: string | null) => string | null;
}

export const notificationIconMap: Record<NotificationType, NotificationMeta> = {
  BOOKING_CHAT_RENTER_MESSAGE: {
    icon: MessageCircle,
    className: "text-blue-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_CHAT_HOST_MESSAGE: {
    icon: MessageCircle,
    className: "text-blue-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_CONFIRMED: {
    icon: CheckCircle,
    className: "text-green-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_DOCUMENT_REJECTED: {
    icon: XCircle,
    className: "text-red-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_DOCUMENT_MISSING: {
    icon: FileWarning,
    className: "text-yellow-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_DOCUMENT_APPROVED: {
    icon: FileCheck,
    className: "text-green-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_DOCUMENT_ACTION_REQUIRED: {
    icon: AlertCircle,
    className: "text-orange-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_CHECK_IN_REQUIRED: {
    icon: LogIn,
    className: "text-blue-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_CHECK_IN_DONE: {
    icon: ClipboardCheck,
    className: "text-green-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
  BOOKING_CHECK_OUT_DONE: {
    icon: LogOut,
    className: "text-gray-500",
    getPath: (id) => (id ? `/host/dashboard/bookings/${id}` : null),
  },
};
