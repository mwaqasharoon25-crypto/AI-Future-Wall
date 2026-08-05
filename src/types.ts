/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FutureProfile {
  name: string;
  career: string;
  year: number;
  workplace: string;
  mission: string;
  superpower: string;
  advice: string[];
  imageUrl?: string;
  isCustomImage?: boolean;
  imageError?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'future-self';
  text: string;
  timestamp: Date;
}

export interface CareerInfo {
  category: string;
  careers: string[];
}

export const CAREER_CATEGORIES: CareerInfo[] = [
  {
    category: "Computing & Artificial Intelligence (RSCI)",
    careers: [
      "Software Engineer",
      "AI Engineer",
      "Data Scientist",
      "Cybersecurity Analyst",
      "Cloud Support Engineer",
      "Game Developer",
      "3D Animator & Visual Artist",
      "DevOps Engineer",
      "Penetration Tester (Ethical Hacker)",
      "UI/UX & AR/VR Developer",
      "IT Project Manager"
    ]
  },
  {
    category: "Rehabilitation & Allied Health Sciences (RCRAHS)",
    careers: [
      "Physical Therapist (DPT)",
      "Clinical Nutritionist & Dietitian",
      "Medical Laboratory Scientist",
      "Radiographer (Medical Imaging)",
      "Sonographer (Ultrasound Tech)",
      "Operation Theater Technologist",
      "Speech & Language Pathologist",
      "Optometrist & Vision Specialist",
      "Anesthesia Technologist",
      "Aesthetic Clinician & Cosmetologist",
      "Clinical Pharmacist"
    ]
  },
  {
    category: "Engineering & Intelligent Systems (RCST)",
    careers: [
      "Electrical Engineer",
      "Biomedical Engineer",
      "Robotics & Automation Engineer",
      "Computer Systems Engineer",
      "Embedded Systems Developer"
    ]
  },
  {
    category: "Business, Analytics & Management (RSBM)",
    careers: [
      "Business Executive & Entrepreneur",
      "Financial Accountant & Auditor",
      "Business Intelligence Analyst",
      "Project Manager (PMP)",
      "Marketing Professional"
    ]
  },
  {
    category: "Psychology, Languages & Hospitality",
    careers: [
      "Clinical Psychologist",
      "Applied Behavior Analyst",
      "Content Manager & Copywriter",
      "Journalist & Communications Specialist",
      "Hotel & Resort Manager",
      "Executive Chef & Culinary Specialist"
    ]
  }
];

export const CAREER_FALLBACK_IMAGES: Record<string, string> = {
  "AI Engineer": "/images/ayesha.jpg",
  "Doctor": "/images/doctor_ali.jpg",
  "Physical Therapist": "/images/doctor_ali.jpg",
  "Physical Therapist (DPT)": "/images/doctor_ali.jpg",
  "Clinical Nutritionist & Dietitian": "/images/doctor_ali.jpg",
  "Medical Laboratory Scientist": "/images/doctor_ali.jpg",
  "Radiographer (Medical Imaging)": "/images/doctor_ali.jpg",
  "Clinical Pharmacist": "/images/doctor_ali.jpg",
  "Chef": "/images/ahmad.jpg",
  "Executive Chef & Culinary Specialist": "/images/ahmad.jpg",
  "Pilot": "/images/arsalan.jpg",
  "Architect": "/images/arsalan.jpg",
  "Teacher": "/images/ayesha.jpg",
  "Entrepreneur": "/images/ahmad.jpg",
  "Business Executive & Entrepreneur": "/images/ahmad.jpg",
  "Financial Accountant & Auditor": "/images/ahmad.jpg",
  "Software Engineer": "/images/arsalan.jpg",
  "Cybersecurity Analyst": "/images/arsalan.jpg",
  "Cyber Security Lead & Specialist": "/images/arsalan.jpg",
  "Data Scientist": "/images/ayesha.jpg",
  "Lawyer": "/images/ahmad.jpg",
  "Psychologist": "/images/ayesha.jpg",
  "Clinical Psychologist": "/images/ayesha.jpg",
  "default": "/images/ahmad.jpg"
};
