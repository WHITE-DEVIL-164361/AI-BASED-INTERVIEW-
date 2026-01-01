
export type UserRole = 'CANDIDATE' | 'COMPANY';

export enum InterviewType {
  FRESHER = 'Fresher',
  EXPERIENCED = 'Experienced',
  TECHNICAL = 'Technical',
  UPSC = 'UPSC/Civil Services'
}

export interface CandidateProfile {
  name: string;
  role: string;
  type: InterviewType;
  details: {
    skills?: string;
    techStack?: string;
    experience?: string;
    optionalSubject?: string;
    graduation?: string;
    attempts?: string;
  };
}

export interface InterviewResult {
  id: string;
  candidateName: string;
  role: string;
  scores: {
    communication: number;
    technical: number;
    confidence: number;
    integrity: number;
  };
  recommendation: 'Strong Hire' | 'Hire' | 'Neutral' | 'Reject';
  summary: string;
  videoUrl?: string;
  timestamp: number;
}

export interface InterviewSession {
  code: string;
  password?: string;
  jobRole: string;
  type: InterviewType;
  isActive: boolean;
}
