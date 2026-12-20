import type { ProjectStatus, Role } from "./constants";

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface MessageDTO {
  id: string;
  projectRequestId: string;
  senderId: string;
  content: string;
  attachmentUrl: string | null;
  attachmentName: string | null;
  attachmentType: string | null;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    role: Role;
  };
}

export interface ProjectRequestDTO {
  id: string;
  studentId: string;
  topic: string;
  theme: string;
  projectType: string;
  deadline: string;
  budgetRange: string;
  estimatedPrice: number | null;
  finalPrice: number | null;
  couponCode: string | null;
  specialRequirements: string | null;
  status: ProjectStatus;
  deliveryFileUrl: string | null;
  deliveryFileName: string | null;
  feedbackRating: number | null;
  feedbackComment: string | null;
  createdAt: string;
  updatedAt: string;
  student?: {
    id: string;
    name: string;
    email: string;
  };
  _count?: {
    messages: number;
  };
}
