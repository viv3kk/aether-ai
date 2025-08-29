import {
  FileCheck2,
  Camera,
  Shield,
} from "lucide-react";

export const SMART_ACTIONS = {
//   TEXT_AND_FILE: {
//     type: "TEXT_AND_FILE",
//     title: "Text & File",
//     subtitle: "Send a message or attach documents",
//     icon: FileText,
//     color: {
//       icon: "text-blue-600",
//       bg: "bg-blue-50",
//       border: "border-blue-200",
//     },
//   },
  SMART_ACTION_REQUEST_DOCUMENT_DRIVERLICENSE: {
    type: "SMART_ACTION_REQUEST_DOCUMENT_DRIVERLICENSE",
    title: "Request Driver's License",
    subtitle: "Ask to upload their driver's license",
    icon: Shield,
    color: {
      icon: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-indigo-200",
    },
  },
  SMART_ACTION_REQUEST_DOCUMENT_INSURANCE: {
    type: "SMART_ACTION_REQUEST_DOCUMENT_INSURANCE",
    title: "Request Insurance Document",
    subtitle: "Request proof of insurance",
    icon: FileCheck2,
    color: {
      icon: "text-green-600",
      bg: "bg-green-50",
      border: "border-green-200",
    },
  },
  SMART_ACTION_REQUEST_PHOTOS_CHECKIN: {
    type: "SMART_ACTION_REQUEST_PHOTOS_CHECKIN",
    title: "Check-In Photos",
    subtitle: "Ask to upload photos at check-in",
    icon: Camera,
    color: {
      icon: "text-yellow-600",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
    },
  },
  SMART_ACTION_REQUEST_PHOTOS_CHECKOUT: {
    type: "SMART_ACTION_REQUEST_PHOTOS_CHECKOUT",
    title: "Check-Out Photos",
    subtitle: "Ask to upload photos at check-out",
    icon: Camera,
    color: {
      icon: "text-rose-600",
      bg: "bg-rose-50",
      border: "border-rose-200",
    },
  },
}as const;
