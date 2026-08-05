/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RiphahProgram {
  id: string;
  name: string;
  degree: 'BS' | 'MS' | 'PhD' | 'Diploma' | 'DPT' | 'Pharm-D' | 'BSc';
  faculty: string;
  duration: string;
  eligibility: string;
  firstSemFee: number;
  totalApproxFee: number;
  professions: string[];
  description: string;
}

export interface RiphahFaculty {
  id: string;
  name: string;
  shortName: string;
  campus: string;
  programs: RiphahProgram[];
}

export const SALAM_SCHOLARSHIPS = [
  {
    tier: 'Tier 1',
    marksPercentage: '80% and above in FSc / A-Level / DAE',
    cgpa: '3.90 to 4.00',
    discount: '100% Tuition Fee Waiver'
  },
  {
    tier: 'Tier 2',
    marksPercentage: '75% to 79.99%',
    cgpa: '3.75 to 3.89',
    discount: '50% Tuition Fee Waiver'
  },
  {
    tier: 'Tier 3',
    marksPercentage: '70% to 74.99%',
    cgpa: '3.50 to 3.74',
    discount: '25% Tuition Fee Waiver'
  }
];

export const RIPHAH_FACULTIES: RiphahFaculty[] = [
  {
    id: 'rsci',
    name: 'Riphah School of Computing & Innovation (RSCI)',
    shortName: 'Computing & AI',
    campus: 'Raiwind Road & Ferozepur Road Campus, Lahore',
    programs: [
      {
        id: 'bscs',
        name: 'BS Computer Science (BSCS)',
        degree: 'BS',
        faculty: 'Computing',
        duration: '4 Years',
        eligibility: 'Min 50% in Intermediate/A-Level (HSSC) with Math (or deficiency math in 1st two sems).',
        firstSemFee: 145100,
        totalApproxFee: 1311840,
        professions: ['Software Developer', 'Web Developer', 'System Analyst', 'Database Administrator', 'Network Engineer', 'QA/Test Engineer', 'Data Analyst'],
        description: 'Covers core computing, data structures, algorithms, AI, cloud systems, and software engineering. NCEAC accredited.'
      },
      {
        id: 'bsse',
        name: 'BS Software Engineering (BSSE)',
        degree: 'BS',
        faculty: 'Computing',
        duration: '4 Years',
        eligibility: 'Min 50% in Intermediate/A-Level (HSSC) with Math.',
        firstSemFee: 145100,
        totalApproxFee: 1311875,
        professions: ['Software Engineer', 'Software Architect', 'Project Coordinator', 'Quality Assurance (QA) Engineer', 'Business Analyst', 'DevOps Engineer'],
        description: 'Focuses on the full software development lifecycle (SDLC), requirement engineering, software architecture, and agile DevOps.'
      },
      {
        id: 'bsai',
        name: 'BS Artificial Intelligence (BSAI)',
        degree: 'BS',
        faculty: 'Computing',
        duration: '4 Years',
        eligibility: 'Min 50% in Intermediate/A-Level with Mathematics.',
        firstSemFee: 145100,
        totalApproxFee: 1311921,
        professions: ['AI/Machine Learning Engineer', 'Data Scientist', 'Computer Vision Engineer', 'NLP Engineer', 'AI Research Associate'],
        description: 'Deep specialization in Machine Learning, Deep Learning, Natural Language Processing, Computer Vision, and Autonomous Systems.'
      },
      {
        id: 'bscy',
        name: 'BS Cyber Security (BSCY)',
        degree: 'BS',
        faculty: 'Computing',
        duration: '4 Years',
        eligibility: 'Min 50% in Intermediate/A-Level with Mathematics.',
        firstSemFee: 145100,
        totalApproxFee: 1311904,
        professions: ['Cyber Security Analyst', 'Penetration Tester (Ethical Hacker)', 'SOC Analyst', 'Information Security Officer', 'Digital Forensics Analyst'],
        description: 'Teaches network security, cryptography, ethical hacking, digital forensics, and secure software development.'
      },
      {
        id: 'bsds',
        name: 'BS Data Science (BSDS)',
        degree: 'BS',
        faculty: 'Computing',
        duration: '4 Years',
        eligibility: 'Min 50% in Intermediate/A-Level with Mathematics/Statistics.',
        firstSemFee: 145100,
        totalApproxFee: 1311904,
        professions: ['Data Scientist', 'Data Analyst', 'Business Intelligence Analyst', 'Machine Learning Engineer', 'Data Engineer'],
        description: 'Trains students in big data analytics, statistical modeling, data mining, machine learning, and visualization.'
      },
      {
        id: 'bsit',
        name: 'BS Information Technology (BSIT)',
        degree: 'BS',
        faculty: 'Computing',
        duration: '4 Years',
        eligibility: 'Min 50% in Intermediate/A-Level.',
        firstSemFee: 145100,
        totalApproxFee: 1311862,
        professions: ['Network Administrator', 'System Administrator', 'IT Support Engineer', 'Web Developer', 'Cloud Support Engineer', 'IT Project Coordinator'],
        description: 'Hands-on training in IT infrastructure, networking, cloud systems, server administration, and enterprise solutions.'
      },
      {
        id: 'bscgv',
        name: 'BS Computer Graphics & Visualization (BSCGV)',
        degree: 'BS',
        faculty: 'Computing',
        duration: '4 Years',
        eligibility: 'Min 45% in Intermediate (HSSC) or IBCC equivalent.',
        firstSemFee: 145100,
        totalApproxFee: 1302869,
        professions: ['Game Developer', '3D Animator', 'Graphic/Visual Designer', 'VR/AR Developer', 'UI/UX Designer', 'Motion Graphics Artist'],
        description: 'Combines creativity and computing in 2D/3D graphics, game development, animation, VFX, and AR/VR technologies.'
      },
      {
        id: 'mscs',
        name: 'MS Computer Science (MSCS)',
        degree: 'MS',
        faculty: 'Computing',
        duration: '2 Years (Weekend)',
        eligibility: '16 years relevant education (BSCS/BSSE/BSIT) with min 2.0/4.0 CGPA or 60%.',
        firstSemFee: 100100,
        totalApproxFee: 322392,
        professions: ['Senior Software Engineer', 'Data Scientist', 'Research Associate', 'University Lecturer', 'Technical Lead'],
        description: 'Graduate specialization in AI, Data Science, Networks, and Software Systems for research and senior technical roles.'
      }
    ]
  },
  {
    id: 'rcrahs',
    name: 'Riphah College of Rehabilitation & Allied Health Sciences (RCRAHS)',
    shortName: 'Allied Health Sciences',
    campus: 'Lahore Campus (Attached 100-bedded Hospital & Clinical Sites)',
    programs: [
      {
        id: 'dpt',
        name: 'Doctor of Physical Therapy (DPT)',
        degree: 'DPT',
        faculty: 'Allied Health',
        duration: '5 Years',
        eligibility: 'Pre-Medical FSc / A-Level with min 60% marks.',
        firstSemFee: 164648,
        totalApproxFee: 1855838,
        professions: ['Physical Therapist', 'Orthopedic Manual Physical Therapist', 'Pediatric Physical Therapist', 'Sports Physical Therapist', 'Exercise Physiologist', 'Rehabilitation Specialist'],
        description: '5-year clinical doctorate program in physical therapy, musculoskeletal rehabilitation, sports medicine, and neurology.'
      },
      {
        id: 'hnd',
        name: 'BS Human Nutrition & Dietetics (BS-HND)',
        degree: 'BS',
        faculty: 'Allied Health',
        duration: '4 Years',
        eligibility: 'FSc Pre-Medical or equivalent.',
        firstSemFee: 148700,
        totalApproxFee: 1196782,
        professions: ['Clinical Nutritionist', 'Dietitian', 'Food Industry Consultant', 'Wellness Coach', 'Public Health Nutritionist'],
        description: 'Prepares experts in dietary planning, clinical nutrition counseling, sports nutrition, and wellness management.'
      },
      {
        id: 'mlt',
        name: 'BS Medical Laboratory Technology (BS-MLT)',
        degree: 'BS',
        faculty: 'Allied Health',
        duration: '4 Years',
        eligibility: 'FSc Pre-Medical or equivalent.',
        firstSemFee: 160382,
        totalApproxFee: 1313371,
        professions: ['Medical Laboratory Scientist', 'Clinical Pathologist Associate', 'Diagnostic Lab Manager', 'Blood Bank Specialist'],
        description: 'Trains specialists in molecular diagnostics, pathology testing, hematology, microbiology, and lab management.'
      },
      {
        id: 'mit',
        name: 'BS Medical Imaging Technology (BS-MIT)',
        degree: 'BS',
        faculty: 'Allied Health',
        duration: '4 Years',
        eligibility: 'FSc Pre-Medical or equivalent.',
        firstSemFee: 158132,
        totalApproxFee: 1266945,
        professions: ['Radiographer', 'MRI Specialist', 'CT Scan Technologist', 'Diagnostic Imaging Consultant'],
        description: 'Hands-on training with hospital X-ray, CT Scan, MRI, and advanced diagnostic radiology equipment.'
      },
      {
        id: 'slp',
        name: 'BS Speech & Language Pathology (BS-SLP)',
        degree: 'BS',
        faculty: 'Allied Health',
        duration: '4 Years',
        eligibility: 'FSc Pre-Medical or equivalent.',
        firstSemFee: 130880,
        totalApproxFee: 1058299,
        professions: ['Speech Language Pathologist', 'Swallowing Disorders Specialist', 'Pediatric Speech Therapist', 'Speech Counselor'],
        description: 'Diagnoses and treats speech, language, swallowing, autism communication, and cognitive disorders.'
      },
      {
        id: 'optometry',
        name: 'BS Optometry & Orthoptics (BS-OO)',
        degree: 'BS',
        faculty: 'Allied Health',
        duration: '4 Years',
        eligibility: 'FSc Pre-Medical or equivalent.',
        firstSemFee: 148700,
        totalApproxFee: 1178974,
        professions: ['Optometrist', 'Vision Care Specialist', 'Orthoptist', 'Eye Clinic Practitioner'],
        description: 'Specializes in vision care, eye examinations, corrective lens prescriptions, and detecting eye conditions.'
      },
      {
        id: 'aesthetics',
        name: 'BS Aesthetic & Skin Care Technology (BS-AST)',
        degree: 'BS',
        faculty: 'Allied Health',
        duration: '4 Years',
        eligibility: 'FSc Pre-Medical or equivalent.',
        firstSemFee: 131650,
        totalApproxFee: 1136675,
        professions: ['Aesthetic Clinician', 'Medical Cosmetologist', 'Skin Care Specialist', 'Dermal Therapist'],
        description: 'Focuses on non-invasive cosmetic procedures, skin health science, laser technology, and aesthetic clinic care.'
      }
    ]
  },
  {
    id: 'rsbm',
    name: 'Riphah School of Business & Management (RSBM)',
    shortName: 'Business & Leadership',
    campus: 'Lahore Campus',
    programs: [
      {
        id: 'bba',
        name: 'Bachelor of Business Administration (BBA)',
        degree: 'BS',
        faculty: 'Business',
        duration: '4 Years',
        eligibility: 'Min 45% marks in Intermediate (FSc/FA/ICS/I.Com).',
        firstSemFee: 119000,
        totalApproxFee: 1078300,
        professions: ['Business Executive', 'Corporate Manager', 'Marketing Manager', 'Operations Manager', 'Entrepreneur'],
        description: 'Comprehensive business administration covering marketing, finance, leadership, corporate strategy, and entrepreneurship.'
      },
      {
        id: 'bsaf',
        name: 'BS Accounting & Finance',
        degree: 'BS',
        faculty: 'Business',
        duration: '4 Years',
        eligibility: 'Min 45% marks in Intermediate.',
        firstSemFee: 119000,
        totalApproxFee: 1078300,
        professions: ['Financial Accountant', 'Forensic Accountant', 'Management Accountant', 'Auditor', 'Financial Analyst'],
        description: 'Specialized accounting, tax audit, financial reporting, corporate governance, and forensic accounting.'
      },
      {
        id: 'bsba',
        name: 'BS Business Analytics',
        degree: 'BS',
        faculty: 'Business',
        duration: '4 Years',
        eligibility: 'Min 45% marks in Intermediate.',
        firstSemFee: 119000,
        totalApproxFee: 1078300,
        professions: ['Business Intelligence Analyst', 'Data-Driven Strategy Consultant', 'Risk Analyst', 'Market Researcher'],
        description: 'Combines business strategy with data analytics, predictive modeling, and business intelligence.'
      },
      {
        id: 'mba',
        name: 'Master of Business Administration (MBA)',
        degree: 'MS',
        faculty: 'Business',
        duration: '1.5 to 2 Years',
        eligibility: '16 years education with min 2.0 CGPA.',
        firstSemFee: 154580,
        totalApproxFee: 583505,
        professions: ['Corporate Executive', 'Business Consultant', 'Senior Operations Manager', 'Managing Director'],
        description: 'Executive management education designed to build strategic leaders and successful startup founders.'
      }
    ]
  },
  {
    id: 'rcst',
    name: 'Riphah College of Science & Technology (RCST)',
    shortName: 'Engineering & Tech',
    campus: 'Lahore Campus (PEC Accredited Level II Washington Accord)',
    programs: [
      {
        id: 'ee',
        name: 'BSc Electrical Engineering',
        degree: 'BSc',
        faculty: 'Engineering',
        duration: '4 Years',
        eligibility: 'Min 60% in FSc Pre-Engg / ICS with Physics & Math. PEC Accredited (Washington Accord Level II).',
        firstSemFee: 119000,
        totalApproxFee: 1066791,
        professions: ['Electrical Engineer', 'Power Systems Engineer', 'Telecommunication Engineer', 'Control Systems Engineer'],
        description: 'Internationally recognized PEC Level II Washington Accord degree for power generation, electronics, and telecom.'
      },
      {
        id: 'bme',
        name: 'BSc Biomedical Engineering',
        degree: 'BSc',
        faculty: 'Engineering',
        duration: '4 Years',
        eligibility: 'Min 60% in FSc Pre-Engg / Pre-Medical with Math. PEC Accredited.',
        firstSemFee: 170612,
        totalApproxFee: 1355376,
        professions: ['Biomedical Engineer', 'Medical Device Specialist', 'Clinical Instrumentation Specialist', 'Bio-electronics Engineer'],
        description: 'Bridges engineering with healthcare technology, medical equipment, imaging, and hospital bio-instrumentation.'
      },
      {
        id: 'robotics',
        name: 'BS Robotics & Intelligent Systems',
        degree: 'BS',
        faculty: 'Engineering',
        duration: '4 Years',
        eligibility: 'Min 45% in FSc Pre-Engg / ICS or equivalent.',
        firstSemFee: 115988,
        totalApproxFee: 1001841,
        professions: ['Robotics Engineer', 'Automation Specialist', 'Embedded AI Systems Developer', 'Mechatronics Specialist'],
        description: 'Cutting-edge program in autonomous robotics, mechatronics, industrial automation, and embedded AI controllers.'
      }
    ]
  },
  {
    id: 'rips',
    name: 'Riphah Institute of Pharmaceutical Sciences (RIPS)',
    shortName: 'Pharmacy Sciences',
    campus: 'Lahore Campus',
    programs: [
      {
        id: 'pharmd',
        name: 'Doctor of Pharmacy (Pharm-D)',
        degree: 'Pharm-D',
        faculty: 'Pharmacy',
        duration: '5 Years',
        eligibility: 'Min 60% in FSc Pre-Medical or equivalent.',
        firstSemFee: 223280,
        totalApproxFee: 2480580,
        professions: ['Clinical Pharmacist', 'Retail Pharmacist', 'Industrial Pharmacist', 'Drug Inspector', 'Quality Control Manager'],
        description: 'Pharmacy Council of Pakistan approved 5-year clinical pharmacy doctorate program for hospital and industrial practice.'
      }
    ]
  },
  {
    id: 'rill',
    name: 'Riphah Institute of Language & Literature (RILL)',
    shortName: 'Languages & Media',
    campus: 'Lahore Campus',
    programs: [
      {
        id: 'bsenglish',
        name: 'BS English (Digital Humanities & Media)',
        degree: 'BS',
        faculty: 'Languages',
        duration: '4 Years',
        eligibility: 'Min 45% in Intermediate / A-Level.',
        firstSemFee: 109100,
        totalApproxFee: 830385,
        professions: ['Content Manager', 'Communications Specialist', 'Copywriter', 'Journalist', 'Language App Developer', 'Digital Content Strategist', 'Technical Writer'],
        description: 'Modern English language degree integrating digital humanities, media communications, technical writing, and content management.'
      }
    ]
  },
  {
    id: 'ricpp',
    name: 'Riphah Institute of Clinical & Professional Psychology (RICPP)',
    shortName: 'Psychology',
    campus: 'Lahore Campus',
    programs: [
      {
        id: 'bspsychology',
        name: 'BS Clinical Psychology',
        degree: 'BS',
        faculty: 'Psychology',
        duration: '4 Years',
        eligibility: 'Min 45% in Intermediate.',
        firstSemFee: 139680,
        totalApproxFee: 1083044,
        professions: ['Clinical Psychologist', 'Counseling Psychologist', 'Behavioral Analyst', 'Mental Health Counselor', 'School Psychologist'],
        description: 'Focuses on psychopathology, psychological testing, behavioral therapy, clinical diagnostics, and counseling.'
      }
    ]
  },
  {
    id: 'rihca',
    name: 'Riphah Institute of Hospitality & Culinary Art (RIHCA)',
    shortName: 'Hospitality & Culinary',
    campus: 'Lahore Campus (In Partnership with HTMi Switzerland)',
    programs: [
      {
        id: 'bshospitality',
        name: 'BS Hospitality Management',
        degree: 'BS',
        faculty: 'Hospitality',
        duration: '4 Years',
        eligibility: 'Min 45% in Intermediate.',
        firstSemFee: 115823,
        totalApproxFee: 929224,
        professions: ['Hotel Manager', 'Resort Manager', 'Executive Chef', 'Event Manager', 'Tourism Director', 'F&B Operations Director'],
        description: 'Specializations in Hotel Management, Tourism Management, and Culinary Arts in partnership with HTMi Switzerland.'
      }
    ]
  }
];
