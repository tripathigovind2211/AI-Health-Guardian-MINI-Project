
export enum RiskLevel {
  LOW = 'Low',
  MODERATE = 'Moderate',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export interface Condition {
  name: string;
  probability: number;
  description: string;
}

export interface HealthAssessment {
  id: string;
  timestamp: number;
  symptoms: string;
  age: number;
  gender: string;
  riskLevel: RiskLevel;
  urgencyScore: number; // 0-100
  summary: string;
  conditions: Condition[];
  nextSteps: string[];
  lifestyleTips: string[];
}

export interface UserProfile {
  age: number;
  gender: string;
  medicalHistory: string;
}
