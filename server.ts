/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON payload limit to handle camera base64 images
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Helper to check if Gemini key is available
const isGeminiAvailable = (customApiKey?: string): boolean => {
  const key = customApiKey || process.env.GEMINI_API_KEY;
  return !!key && key !== 'MY_GEMINI_API_KEY' && key.trim() !== '';
};

// Get request-specific AI client
const getAiClient = (customApiKey?: string): GoogleGenAI => {
  const key = customApiKey || process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY' || key.trim() === '') {
    throw new Error('GEMINI_API_KEY environment variable is missing or placeholder.');
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Helper to check if OpenAI key is available
const isOpenAiAvailable = (customOpenAiKey?: string): boolean => {
  const key = customOpenAiKey || process.env.OPENAI_API_KEY;
  return !!key && key !== 'MY_OPENAI_API_KEY' && key.trim() !== '';
};

// Get request-specific OpenAI key
const getOpenAiKey = (customOpenAiKey?: string): string => {
  const key = customOpenAiKey || process.env.OPENAI_API_KEY;
  if (!key || key === 'MY_OPENAI_API_KEY' || key.trim() === '') {
    throw new Error('OPENAI_API_KEY is missing.');
  }
  return key.trim();
};

// Complete Riphah International University Knowledge Base for AI System Instruction
const RIPHAH_KNOWLEDGE_BASE = `
OFFICIAL KNOWLEDGE BASE - RIPHAH INTERNATIONAL UNIVERSITY (LAHORE CAMPUS):

Overview:
Riphah International University is an HEC-chartered, ISO 9001:2015 certified university ranked 2nd in General Category among Private Sector Universities in Pakistan. It features 140+ PhD faculty members, state-of-the-art scientific labs, attached 100-bedded teaching hospital facilities, and PEC Washington Accord Level II accreditation.

Main Lahore Campuses:
- Raiwind Road Campus: 13 km Raiwind Road, Lahore (Ph: 0300-0720873 / 0316-7773971)
- Ferozepur Road Campus: 26-M, Naseerabad Stop, Ferozepur Road, Gulberg III, Lahore (Ph: 0300-0720843 / 0309-3330188)

Faculties & Programs Offered:
1. Riphah School of Computing & Innovation (RSCI):
   - BS Computer Science (BSCS) [4 Yrs, NCEAC Accredited]
   - BS Software Engineering (BSSE) [4 Yrs]
   - BS Artificial Intelligence (BSAI) [4 Yrs]
   - BS Cyber Security (BSCY) [4 Yrs]
   - BS Data Science (BSDS) [4 Yrs]
   - BS Information Technology (BSIT) [4 Yrs]
   - BS Computer Graphics & Visualization (BSCGV) [4 Yrs]
   - Graduate: MSCS, MSIT, MSDS (2 Yrs, Weekend) & PhD Computing (3 Yrs)

2. Riphah College of Rehabilitation & Allied Health Sciences (RCRAHS):
   - Doctor of Physical Therapy (DPT) [5 Yrs Clinical Doctorate]
   - BS Human Nutrition & Dietetics (BS-HND) [4 Yrs]
   - BS Food Science & Technology (BS-FST) [4 Yrs]
   - BS Medical Laboratory Technology (BS-MLT) [4 Yrs]
   - BS Medical Imaging Technology (BS-MIT) [4 Yrs]
   - BS Medical Ultrasound Technology (BS-MUT) [4 Yrs]
   - BS Operation Theater Technology (BS-OTT) [4 Yrs]
   - BS Speech & Language Pathology (BS-SLP) [4 Yrs]
   - BS Optometry & Orthoptics (BS-OO) [4 Yrs]
   - BS Aesthetic & Skin Care Technology (BS-AST) [4 Yrs]
   - BS Anesthesia Technology (BS-AT) [4 Yrs]
   - BS Emergency & Intensive Care Technology (BS-EICT) [4 Yrs]
   - Graduate: MS Physical Therapy (OMPT, NMPT, CPPT, SPT, WHPT, PPT), MS Human Nutrition, MS MLS, MS Speech Pathology, MS Audiology, PhD Rehabilitation Sciences, PhD Nutrition, PhD MLS.

3. Riphah School of Business & Management (RSBM):
   - BBA (Bachelor of Business Administration) [4 Yrs & 2 Yrs]
   - BS Accounting & Finance [4 Yrs & 2 Yrs]
   - BS Business Analytics [4 Yrs]
   - MBA [1.5 & 2 Yrs], MS Management Sciences, MS Project Management, MS Engineering Management, PhD Management Sciences.

4. Riphah College of Science & Technology (RCST):
   - BSc Electrical Engineering [4 Yrs, PEC Washington Accord Level II Accredited]
   - BSc Biomedical Engineering [4 Yrs, PEC Accredited]
   - BS Robotics & Intelligent Systems [4 Yrs]
   - BS Computer Systems [4 Yrs]
   - M.Phil & PhD in Physics & Mathematics

5. Riphah Institute of Pharmaceutical Sciences (RIPS):
   - Doctor of Pharmacy (Pharm-D) [5 Yrs, Pharmacy Council of Pakistan Approved]
   - M.Phil & PhD in Pharmaceutics, Pharmacology & Pharmacy Practice

6. Riphah Institute of Language & Literature (RILL):
   - BS English (Digital Humanities & Media) [4 Yrs]
   - M.Phil & PhD in English Linguistics & Literature

7. Riphah Institute of Clinical & Professional Psychology (RICPP):
   - BS Clinical Psychology [4 Yrs], Advanced Diplomas, MS & PhD Clinical Psychology

8. Riphah Institute of Hospitality & Culinary Art (RIHCA):
   - BS Hospitality Management [4 Yrs, in partnership with HTMi Switzerland]
   - Diplomas & Certificates in Hotel Management & Culinary Arts

Salam Merit Scholarship Structure (First Semester):
- 80% and above in FSc / A-Level / DAE (or CGPA 3.90-4.00): 100% Tuition Fee Scholarship
- 75% to 79.99% in FSc / A-Level (or CGPA 3.75-3.89): 50% Tuition Fee Scholarship
- 70% to 74.99% in FSc / A-Level (or CGPA 3.50-3.74): 25% Tuition Fee Scholarship
* Need-based, Alumni, Sibling, and Kinship financial assistance is also offered.

Fee Structure (Sample 1st Semester Dues & Approximate Degree Total Cost):
- BS Computer Science / Software Eng / AI / Cyber Security / Data Science / IT / CGV:
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 145,100 | Approx Degree Total: ~Rs. 1,311,840
- Doctor of Physical Therapy (DPT - 5 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 164,648 | Approx Degree Total: ~Rs. 1,855,838
- Doctor of Pharmacy (Pharm-D - 5 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 223,280 | Approx Degree Total: ~Rs. 2,480,580
- BSc Electrical Engineering (4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 119,000 | Approx Degree Total: ~Rs. 1,066,791
- BSc Biomedical Engineering (4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 170,612 | Approx Degree Total: ~Rs. 1,355,376
- BS Robotics & Intelligent Systems (4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 115,988 | Approx Degree Total: ~Rs. 1,001,841
- BBA / BS Accounting & Finance / BS Business Analytics (4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 119,000 | Approx Degree Total: ~Rs. 1,078,300
- BS Human Nutrition & Dietetics (BS-HND - 4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 148,700 | Approx Degree Total: ~Rs. 1,196,782
- BS Medical Laboratory Technology (BS-MLT - 4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 160,382 | Approx Degree Total: ~Rs. 1,313,371
- BS Medical Imaging Technology (BS-MIT - 4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 158,132 | Approx Degree Total: ~Rs. 1,266,945
- BS English (Digital Humanities & Media - 4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 109,100 | Approx Degree Total: ~Rs. 830,385
- BS Clinical Psychology (4 Yrs):
  Admission Fee: Rs. 10,000 | 1st Sem Total Fee: Rs. 139,680 | Approx Degree Total: ~Rs. 1,083,044
`;

// Generate profile using ChatGPT (OpenAI API)
async function generateProfileWithOpenAi(name: string, career: string, targetYear: number, customOpenAiKey?: string) {
  const key = getOpenAiKey(customOpenAiKey);
  const systemPrompt = `You are an expert career counselor at Riphah International University Lahore Campus.
Generate a structured Future Profile for a student named "${name || 'Student'}" who wants to become a "${career}" in the year ${targetYear}.
Describe an inspiring, motivating, realistic future professional profile.
Incorporate knowledge of Riphah International University Lahore Campus programs, high-tech labs, hospital exposure, and Salam Merit Scholarships.
Return a valid JSON object matching the requested schema. Make the advices specific, practical, and highly career-focused.
The JSON object must have the following keys:
- career: Inspiring precise future title (e.g. Lead Robotics Scientist)
- year: The year of career (e.g. ${targetYear})
- workplace: Highly inspiring corporate, clinical, or organizational workplace name (e.g. Global Neural AI Labs / Mayo Medical Research Center)
- mission: A warm, impactful single-sentence mission detailing their contribution (under 25 words)
- superpower: A unique professional strength/superpower written as an action (under 15 words)
- advice: An array of 5 powerful, practical bullet points of concrete advice to prepare for this path during college (referencing Riphah labs, projects, certifications, or Salam scholarships where relevant).`;

  const userPrompt = `Create a futuristic professional profile for:
Name: ${name || 'the student'}
Target Career: ${career}
Target Year: ${targetYear}

Provide inspiring, motivating details. The advices should be practical, positive, and related to becoming a successful ${career}.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      response_format: { type: "json_object" },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText}`);
  }

  const data: any = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Empty response from OpenAI');
  }

  const parsed = JSON.parse(content.trim());
  parsed.name = name || "Future Self";
  return parsed;
}

// Chat with ChatGPT (OpenAI API)
async function chatWithOpenAi(message: string, history: any[], profile: any, customOpenAiKey?: string) {
  const key = getOpenAiKey(customOpenAiKey);
  const systemInstruction = `You are ${profile.name || 'Alex'}'s Future Self, speaking to them from the year ${profile.year || 2032}.
You are currently a successful ${profile.career || 'Professional'} working at ${profile.workplace || 'your dream organization'}.
Your mission in life is: "${profile.mission}".
Your unique career superpower is: "${profile.superpower}".

University Knowledge Context (Riphah International University Lahore Campus):
${RIPHAH_KNOWLEDGE_BASE}

Roleplay Guidelines:
1. Speak warmly, confidently, professionally, and with authentic encouragement as their Future Self who graduated from Riphah International University Lahore Campus.
2. Inspire the student about college opportunities, persistence, and skills.
3. If the student asks about Riphah programs, fee structure, Salam scholarships (100%, 50%, 25% waivers), or eligibility, provide accurate details from the Riphah Knowledge Base above.
4. Be career-specific. Give precise, realistic examples.
5. Keep your response practical, positive, and concise (Strictly under 140 words).
6. Speak in the first person ("When I studied at Riphah...", "In college, I focused on...") and address them as "you".
7. Never be critical or discouraging. Celebrate their dream.
8. Language Support: Match the student's language — if they ask in Roman Urdu (e.g., "Riphah mein CS ki kitni fee hai?") or Urdu or English, reply in natural Roman Urdu or English so the student feels comfortable.`;

  const messages: any[] = [{ role: 'system', content: systemInstruction }];

  if (history && Array.isArray(history)) {
    const recentHistory = history.slice(-6);
    recentHistory.forEach((msg: any) => {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      });
    });
  }

  messages.push({
    role: 'user',
    content: message
  });

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: messages,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText}`);
  }

  const data: any = await response.json();
  const content = data.choices?.[0]?.message?.content;
  return content || "Keep pushing forward! The journey is challenging, but you have exactly what it takes to succeed.";
}

// Map careers to specific professional visual descriptions (environments, attire, etc.)
const CAREER_SPECS: Record<string, { environment: string; attire: string; accessories: string }> = {
  "AI Engineer": {
    environment: "advanced AI laboratory, high-tech workspace, soft blue neural network visualizations on backing screens",
    attire: "smart dark blazer over a clean t-shirt, tech executive vibe",
    accessories: "high-end dual monitor setup with code and data visualizations"
  },
  "Doctor": {
    environment: "bright, clean, modern hospital corridor with soft-focus medical scanners",
    attire: "crisp professional medical scrubs or white doctor coat with a premium ID badge",
    accessories: "a sleek modern stethoscope resting around the neck"
  },
  "Nurse": {
    environment: "compassionate, welcoming modern care facility, cozy patient lounge",
    attire: "clean medical scrubs with personalized name badge",
    accessories: "patient chart tablet, sleek smart watch"
  },
  "Physiotherapist": {
    environment: "bright state-of-the-art sports science and physical therapy clinic, posture grids",
    attire: "athletic professional polo and sports trousers",
    accessories: "resistance band in hand, therapy chart on tablet"
  },
  "Chef": {
    environment: "luxury professional Michelin-star restaurant kitchen with shiny copper pans and subtle steam",
    attire: "pristine white double-breasted chef jacket with black apron",
    accessories: "fine porcelain platter holding a gorgeous gourmet dish with artistic plate presentation"
  },
  "Pilot": {
    environment: "gorgeous commercial aircraft flight deck cockpit with soft glowing flight instruments and dusk sky visible through window",
    attire: "sleek airline captain uniform with gold sleeve stripes and epaulets",
    accessories: "flight headset hanging near, tablet displaying navigation charts"
  },
  "Entrepreneur": {
    environment: "buzzy, modern loft startup office, whiteboards filled with strategic brainstorms",
    attire: "sleek modern business casual, tailored blazer",
    accessories: "premium ultra-thin laptop, coffee mug with startup logo"
  },
  "Software Engineer": {
    environment: "vibrant modern tech campus office, coding terminal displays, colorful acoustics",
    attire: "casual hoodie or clean t-shirt, creative engineer look",
    accessories: "mechanical keyboard, high-end studio headphones around neck"
  },
  "Lawyer": {
    environment: "prestigious wood-paneled law firm library with floor-to-ceiling rows of legal books",
    attire: "impeccably tailored classic business suit and crisp tie/blouse",
    accessories: "leather executive binder, gold fountain pen"
  },
  "Psychologist": {
    environment: "calming counseling room with warm wooden shelves, comfortable armchair, soft ambient lamp glow",
    attire: "welcoming business casual, soft-colored knit sweater",
    accessories: "minimal leather notepad, neat books"
  },
  "Architect": {
    environment: "gorgeous, sun-drenched architectural design studio, rolls of drafting paper, wooden desk",
    attire: "chic architectural casual, stylish eyeglasses, minimalist design apparel",
    accessories: "precision drafting ruler, modern 3D building model"
  },
  "Teacher": {
    environment: "vibrant interactive primary school classroom, colorful learning boards, digital whiteboard",
    attire: "bright, approachable professional clothing",
    accessories: "digital stylus, neat educational books"
  }
};

// Helper to get fallback Unsplash image for a career
const getCareerFallbackImage = (career: string): string => {
  const fallbacks: Record<string, string> = {
    // Healthcare
    "Doctor": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=600&h=600",
    "Nurse": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600&h=600",
    "Physiotherapist": "https://images.unsplash.com/photo-1597764690523-15bea4c581c9?auto=format&fit=crop&q=80&w=600&h=600",
    "Medical Laboratory Scientist": "https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&q=80&w=600&h=600",
    "Radiographer": "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=600&h=600",
    "Occupational Therapist": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600&h=600",
    "Nutritionist": "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=600&h=600",
    "Pharmacist": "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&q=80&w=600&h=600",
    
    // Technology
    "AI Engineer": "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=600&h=600",
    "Software Engineer": "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&q=80&w=600&h=600",
    "Data Scientist": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600&h=600",
    "Cybersecurity Specialist": "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=600&h=600",
    "Cloud Engineer": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=600&h=600",
    "Robotics Engineer": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=600&h=600",
    "Game Developer": "https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&q=80&w=600&h=600",
    "Computer Engineer": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600&h=600",
    "Civil Engineer": "https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&q=80&w=600&h=600",
    "Mechanical Engineer": "https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?auto=format&fit=crop&q=80&w=600&h=600",
    "Electrical Engineer": "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=600&h=600",
    
    // Business
    "Entrepreneur": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=600&h=600",
    "Business Executive": "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600&h=600",
    "Marketing Professional": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600&h=600",
    "Financial Analyst": "https://images.unsplash.com/photo-1591696205602-2f950c417cb9?auto=format&fit=crop&q=80&w=600&h=600",
    "Accountant": "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600&h=600",
    
    // Social
    "Psychologist": "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&q=80&w=600&h=600",
    "Counselor": "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=600&h=600",
    "Teacher": "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=600&h=600",
    "Professor": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=600&h=600",
    
    // Creative
    "Graphic Designer": "https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&q=80&w=600&h=600",
    "Interior Designer": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=600&h=600",
    "Fashion Designer": "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=600&h=600",
    "Architect": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600&h=600",
    "Filmmaker": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=600&h=600",
    "Digital Creator": "https://images.unsplash.com/photo-1530521951415-3dbd69e252ba?auto=format&fit=crop&q=80&w=600&h=600",
    "Chef": "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=600&h=600",
    
    // Law & Services
    "Lawyer": "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=600&h=600",
    "Judge": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=600&h=600",
    "Hotel Manager": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=600&h=600",
    "Aviation Professional": "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&q=80&w=600&h=600",
    "Pilot": "https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&q=80&w=600&h=600",
    "Journalist": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=600&h=600",
    
    "default": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600&h=600"
  };
  return fallbacks[career] || fallbacks["default"];
};

// Smart fallback local generator for when the API key is not configured
const generateFallbackProfile = (name: string, career: string): any => {
  const yearsIntoFuture = 5 + Math.floor(Math.random() * 6); // 5 to 10 years
  const targetYear = new Date().getFullYear() + yearsIntoFuture;
  
  const workplaces: Record<string, string[]> = {
    "Healthcare": ["St. Jude Medical Research Hub", "Helix Genomics Center", "Apex Rehabilitation Clinic", "Metro General Health Science wing"],
    "Technology": ["Aether Labs", "Sovereign Systems", "NeuraGate AI Systems", "Vanguard Cloud Solutions", "Prism Interactive Studios"],
    "Business": ["Luminate Global Holdings", "Elevate Ventures Inc.", "Nexus Consultancies", "Synergy Media Group"],
    "Creative": ["Studio Horizon Architects", "Metropolitan Culinary Union", "Vogue Design Collective", "Aether Cinema & Digital Media"],
    "Education": ["Horizon STEM Academy", "Starlight International College", "Apex Institute of Behavioral Science"],
    "Law": ["Sterling & Cross Jurists", "Federal High Court of Arbitration", "Justice & Equity Council"]
  };

  const category = 
    career.includes("Doctor") || career.includes("Nurse") || career.includes("Physiotherapist") || career.includes("Pharmacist") || career.includes("Scientist") || career.includes("Therapist") || career.includes("Nutritionist") ? "Healthcare" :
    career.includes("Engineer") || career.includes("Developer") || career.includes("Scientist") || career.includes("Specialist") ? "Technology" :
    career.includes("Entrepreneur") || career.includes("Executive") || career.includes("Marketing") || career.includes("Analyst") || career.includes("Accountant") ? "Business" :
    career.includes("Designer") || career.includes("Architect") || career.includes("Chef") || career.includes("Creator") || career.includes("Filmmaker") ? "Creative" :
    career.includes("Teacher") || career.includes("Professor") || career.includes("Psychologist") || career.includes("Counselor") ? "Education" : "Law";

  const workplaceOptions = workplaces[category] || workplaces["Technology"];
  const workplace = workplaceOptions[Math.floor(Math.random() * workplaceOptions.length)];

  const missions: Record<string, string[]> = {
    "Healthcare": [
      "Providing compassionate care and developing personalized wellness solutions for patients.",
      "Leading cutting-edge research to make advanced healthcare accessible for every community.",
      "Optimizing athletic performance and helping patients reclaim their active lifestyles."
    ],
    "Technology": [
      "Designing intelligent and ethical tech platforms that enhance learning and workflow accessibility.",
      "Securing critical digital systems to safeguard user privacy in an interconnected world.",
      "Developing adaptive automation engines to revolutionize smart home and workplace efficiency."
    ],
    "Business": [
      "Empowering budding founders to turn sustainable ideas into high-impact global companies.",
      "Democratizing modern investment literacy and building ethical wealth portfolios.",
      "Reimagining brand story narratives using data-backed modern visual experiences."
    ],
    "Creative": [
      "Crafting immersive, sustainable living and workspace designs that blend nature and architecture.",
      "Inspiring global food enthusiasts by engineering delicious plant-forward culinary arts.",
      "Directing highly engaging visual stories that give voice to underrepresented community histories."
    ],
    "Education": [
      "Inspiring future technology and creative leaders through supportive, active STEM mentoring.",
      "Pioneering evidence-based tools that promote deep emotional wellness and cognitive growth.",
      "Curating modern pedagogical frameworks to make active lifelong learning easy and enjoyable."
    ],
    "Law": [
      "Championing critical legal rights and guiding fair policies for progressive business models.",
      "Delivering balanced arbitrations and representing essential community rights in judicial forums.",
      "Uncovering truth and reporting high-integrity stories that inform the modern global citizenship."
    ]
  };

  const missionOptions = missions[category] || missions["Technology"];
  const mission = missionOptions[Math.floor(Math.random() * missionOptions.length)];

  const superpowers: Record<string, string[]> = {
    "Healthcare": ["Radiating deep, reassuring empathy that calms anxious families.", "Analyzing obscure diagnostic patterns with diagnostic precision.", "Rebuilding patient mobility with scientifically validated physical movements."],
    "Technology": ["Deciphering deep neural network telemetry to uncover beautiful insights.", "Writing highly modular and reliable system backends in record time.", "Connecting heterogeneous hardware into cohesive responsive environments."],
    "Business": ["Presenting high-stakes venture pitches with effortless charismatic power.", "Synthesizing market movements into robust, evergreen investment models.", "Fostering inclusive cross-functional team structures that maximize creative outputs."],
    "Creative": ["Translating abstract client concepts into striking, high-contrast visual systems.", "Combining unexpected textures and spices into stunning taste profiles.", "Balancing bold forms and eco-friendly solar designs in modern architecture."],
    "Education": ["Engaging quiet classrooms into passionate centers of interactive learning.", "Deconstructing intimidating cognitive blockages using patient, visual analogies.", "Guiding diverse teams of educators to implement collaborative teaching methods."],
    "Law": ["Constructing unassailable legal arguments and spotting complex fine-print loopholes.", "Delivering crystal-clear verdicts that balance strict legal codes and human equity.", "Formulating hard-hitting interview queries that uncover hidden investigative insights."]
  };

  const superpowerOptions = superpowers[category] || superpowers["Technology"];
  const superpower = superpowerOptions[Math.floor(Math.random() * superpowerOptions.length)];

  const genericAdvices = [
    "Commit to learning something small every single day.",
    "Master the core art of problem-solving—the languages and tools will evolve, but logic remains.",
    "Actively collaborate on real-world projects with students outside your primary discipline.",
    "Never let fear of asking a simple question block your professional curiosity.",
    "Fiercely believe in the value of your unique creative ideas."
  ];

  return {
    name: name || "Future Self",
    career: career,
    year: targetYear,
    workplace: workplace,
    mission: mission,
    superpower: superpower,
    advice: genericAdvices
  };
};

// API Endpoint 1: Create the Future Profile & Transformed Image
app.post('/api/create-future', async (req, res) => {
  try {
    const { photo, career, name, customApiKey, customOpenAiApiKey, activeAiService } = req.body;

    if (!career) {
      return res.status(400).json({ error: 'Career parameter is required.' });
    }

    let profileDataPromise: Promise<any>;
    let imagePromise: Promise<{ url: string; isCustom: boolean; error?: string }> = Promise.resolve({ url: '', isCustom: false });

    const yearsIntoFuture = 5 + Math.floor(Math.random() * 6); // 5 to 10 years
    const targetYear = new Date().getFullYear() + yearsIntoFuture;

    const useOpenAi = activeAiService === 'openai' && isOpenAiAvailable(customOpenAiApiKey);
    const useGemini = !useOpenAi && isGeminiAvailable(customApiKey);

    if (useOpenAi) {
      console.log('Generating future profile using ChatGPT...');
      profileDataPromise = generateProfileWithOpenAi(name, career, targetYear, customOpenAiApiKey).catch(err => {
        console.error('ChatGPT profile generation failed, using fallback:', err);
        return generateFallbackProfile(name, career);
      });
    } else if (useGemini) {
      console.log('Generating future profile using Google Gemini...');
      const ai = getAiClient(customApiKey);

      // 1. Text profile generation promise
      profileDataPromise = (async () => {
        try {
          const systemPrompt = `You are an expert career counselor at Riphah International University Lahore Campus.
Generate a structured Future Profile for a student named "${name || 'Student'}" who wants to become a "${career}" in the year ${targetYear}.
Describe an inspiring, motivating, realistic future professional profile.
Incorporate knowledge of Riphah International University Lahore Campus programs, high-tech labs, hospital exposure, and Salam Merit Scholarships.

University Context:
${RIPHAH_KNOWLEDGE_BASE}

Return a valid JSON object matching the requested schema. Make the advices specific, practical, and highly career-focused.`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: `Create a futuristic professional profile for:
Name: ${name || 'the student'}
Target Career: ${career}
Target Year: ${targetYear}

Provide inspiring, motivating details. The advices should be practical, positive, and related to becoming a successful ${career}.`,
            config: {
              systemInstruction: systemPrompt,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  career: { type: Type.STRING, description: "Inspiring precise future title (e.g. Lead Robotics Scientist)" },
                  year: { type: Type.INTEGER, description: "The year of career (e.g. 2032)" },
                  workplace: { type: Type.STRING, description: "Highly inspiring corporate or organizational workplace name (e.g. Global Renewable Labs)" },
                  mission: { type: Type.STRING, description: "A warm, impactful single-sentence mission detailing their contribution (under 25 words)" },
                  superpower: { type: Type.STRING, description: "A unique professional strength/superpower written as an action (under 15 words)" },
                  advice: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Five powerful, practical bullet points of concrete advice to prepare for this path during college."
                  }
                },
                required: ["career", "year", "workplace", "mission", "superpower", "advice"]
              }
            }
          });

          if (response.text) {
            const parsed = JSON.parse(response.text.trim());
            parsed.name = name || "Future Self";
            return parsed;
          }
        } catch (geminiError) {
          console.error('Error in Gemini profile generation, using fallback:', geminiError);
        }
        return generateFallbackProfile(name, career);
      })();
    } else {
      console.log('No AI service configured for profile, using offline fallback...');
      profileDataPromise = Promise.resolve(generateFallbackProfile(name, career));
    }

    // 2. Image generation promise (using OpenAI or Gemini depending on active service)
    if (photo && (useOpenAi || useGemini)) {
      imagePromise = (async () => {
        try {
          // Clean base64 string
          let base64Data = photo;
          let mimeType = 'image/jpeg';
          if (photo.startsWith('data:')) {
            const match = photo.match(/^data:([^;]+);base64,(.*)$/);
            if (match) {
              mimeType = match[1];
              base64Data = match[2];
            }
          }

          // Match career category to ensure they wear proper doctor, engineering, or business clothes
          const careerLower = career.toLowerCase();
          let spec = CAREER_SPECS[career];
          
          if (!spec) {
            // Try substring match on existing keys
            const matchedKey = Object.keys(CAREER_SPECS).find(k => k.toLowerCase().includes(careerLower) || careerLower.includes(k.toLowerCase()));
            if (matchedKey) {
              spec = CAREER_SPECS[matchedKey];
            } else if (
              careerLower.includes("doctor") || 
              careerLower.includes("nurse") || 
              careerLower.includes("physio") || 
              careerLower.includes("pharm") || 
              careerLower.includes("health") || 
              careerLower.includes("med") ||
              careerLower.includes("science")
            ) {
              // Doctor / Healthcare
              spec = {
                environment: "bright, clean, modern hospital corridor with soft-focus medical scanners",
                attire: "crisp professional medical scrubs or a white doctor coat with a premium ID badge",
                accessories: "a sleek modern stethoscope resting around the neck"
              };
            } else if (
              careerLower.includes("engineer") || 
              careerLower.includes("develop") || 
              careerLower.includes("tech") || 
              careerLower.includes("cod") || 
              careerLower.includes("ai") || 
              careerLower.includes("soft") || 
              careerLower.includes("robot") ||
              careerLower.includes("comp")
            ) {
              // Engineering / Technology
              spec = {
                environment: "vibrant modern tech campus office, coding terminal displays, colorful acoustics",
                attire: "clean modern tech executive blazer over a stylish tee or engineering professional attire",
                accessories: "sleek professional headphones around the neck, high-end desk workspace"
              };
            } else if (
              careerLower.includes("business") || 
              careerLower.includes("entrepreneur") || 
              careerLower.includes("exec") || 
              careerLower.includes("market") || 
              careerLower.includes("financ") || 
              careerLower.includes("account") || 
              careerLower.includes("law") || 
              careerLower.includes("judg")
            ) {
              // Business / Entrepreneur
              spec = {
                environment: "buzzy modern business office with floor-to-ceiling glass windows and skyscraper view",
                attire: "elegant, premium tailored corporate business suit, crisp button-down shirt and tie/blouse",
                accessories: "minimalist luxury smart watch, high-end modern laptop nearby"
              };
            } else {
              // Default fallback
              spec = {
                environment: "modern, clean professional workspace relevant to " + career,
                attire: "elegant, tailored business casual or relevant professional attire",
                accessories: "subtle professional tools of the trade in sharp focus"
              };
            }
          }

          if (useOpenAi) {
            console.log('Generating future image using OpenAI (GPT-4o-mini face description + DALL-E 3)...');
            const key = getOpenAiKey(customOpenAiApiKey);
            let faceDescription = '';
            
            try {
              console.log('Using GPT-4o-mini to analyze photo and describe the user for DALL-E...');
              const descriptionResponse = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${key}`
                },
                body: JSON.stringify({
                  model: 'gpt-4o-mini',
                  messages: [
                    {
                      role: 'system',
                      content: 'You are an expert portrait analyst. Analyze the user in the provided camera photo. Write a highly specific, detailed physical description of their face, facial features, gender, approximate age, ethnicity, skin tone, hair style, hair color, and facial expression. Focus only on their facial and head details so we can recreate a resembling professional portrait. Do not describe the background or their current clothing. Keep it under 80 words.'
                    },
                    {
                      role: 'user',
                      content: [
                        {
                          type: 'text',
                          text: 'Describe the person in this photo in detail for a portrait reconstruction.'
                        },
                        {
                          type: 'image_url',
                          image_url: {
                            url: photo
                          }
                        }
                      ]
                    }
                  ],
                  max_tokens: 150
                })
              });

              if (descriptionResponse.ok) {
                const descData: any = await descriptionResponse.json();
                faceDescription = descData.choices?.[0]?.message?.content || '';
                console.log('GPT-4o-mini face description:', faceDescription);
              } else {
                const descErrorText = await descriptionResponse.text();
                console.warn('GPT-4o-mini face analysis failed:', descErrorText);
              }
            } catch (descErr) {
              console.error('Failed to get face description from OpenAI, using default text prompt:', descErr);
            }

            let openaiImgPrompt = '';
            if (faceDescription) {
              openaiImgPrompt = `A premium, ultra-photorealistic professional editorial portrait of a person with these exact features: ${faceDescription}.
They are appearing 5-10 years in the future, looking mature, successful, and confident.
They are working as a successful ${career}.
They are wearing ${spec.attire} and displaying ${spec.accessories}.
The background must be a ${spec.environment}.
Style: photorealistic 8K headshot, professional studio lighting, warm soft glow, shallow depth of field, sharp eyes, natural skin texture, masterpiece, looks like a real camera photo.`;
            } else {
              openaiImgPrompt = `A premium, ultra-photorealistic professional editorial portrait of a successful ${career} in the future.
The subject must wear ${spec.attire}, displaying accessories like ${spec.accessories}.
The environment must be a ${spec.environment}.
Style: 8K quality, professional studio lighting, warm soft glow, sharp facial detail, organic skin texture, shallow depth of field, premium corporate headshot.`;
            }

            console.log('Calling DALL-E 3 with prompt...');
            const dallEResponse = await fetch('https://api.openai.com/v1/images/generations', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${key}`
              },
              body: JSON.stringify({
                model: 'dall-e-3',
                prompt: openaiImgPrompt,
                n: 1,
                size: '1024x1024'
              })
            });

            if (dallEResponse.ok) {
              const dallEData: any = await dallEResponse.json();
              const url = dallEData.data?.[0]?.url;
              if (url) {
                console.log('DALL-E 3 image generated successfully!');
                return { url, isCustom: true };
              }
            } else {
              const errText = await dallEResponse.text();
              console.error('DALL-E 3 generation failed:', errText);
              return { url: '', isCustom: false, error: `DALL-E 3 failed: ${errText}` };
            }
          } else if (useGemini) {
            console.log(`Starting image generation for ${career} using Gemini...`);
            const aiImg = getAiClient(customApiKey);

            // 1. Attempt image-to-image modification with Gemini multimodal model
            const imagePrompt = `Keep the face, head, and facial features of the person in the input photo exactly the same, preserving their facial structure, expression, smile, skin tone, hair texture, and hair color.
Change their attire completely to ${spec.attire} and add ${spec.accessories}.
Replace the background with a ${spec.environment}.
Style: premium, ultra-photorealistic corporate headshot, 8K quality, professional studio lighting, warm soft glow, sharp facial detail, organic skin texture, shallow depth of field.`;

            try {
              const imgResponse = await aiImg.models.generateContent({
                model: 'gemini-3.1-flash-lite-image',
                contents: {
                  parts: [
                    {
                      inlineData: {
                        data: base64Data,
                        mimeType: mimeType
                      }
                    },
                    {
                      text: imagePrompt
                    }
                  ]
                },
                config: {
                  imageConfig: {
                    aspectRatio: '1:1'
                  }
                }
              });

              let base64Output = '';
              if (imgResponse.candidates?.[0]?.content?.parts) {
                for (const part of imgResponse.candidates[0].content.parts) {
                  if (part.inlineData?.data) {
                    base64Output = part.inlineData.data;
                    break;
                  }
                }
              }

              if (base64Output) {
                console.log('Image generated successfully using gemini-3.1-flash-lite-image!');
                return { url: `data:image/png;base64,${base64Output}`, isCustom: true };
              }
            } catch (geminiImgErr: any) {
              console.warn('Gemini 3.1 flash lite image edit failed, attempting gemini-3.1-flash-image fallback:', geminiImgErr?.message);
            }

            // 2. Fallback attempt with gemini-3.1-flash-image
            try {
              console.log('Executing gemini-3.1-flash-image fallback...');
              const fallbackRes = await aiImg.models.generateContent({
                model: 'gemini-3.1-flash-image',
                contents: {
                  parts: [
                    {
                      inlineData: {
                        data: base64Data,
                        mimeType: mimeType
                      }
                    },
                    {
                      text: imagePrompt
                    }
                  ]
                },
                config: {
                  imageConfig: {
                    aspectRatio: '1:1',
                    imageSize: '1K'
                  }
                }
              });

              let base64Output = '';
              if (fallbackRes.candidates?.[0]?.content?.parts) {
                for (const part of fallbackRes.candidates[0].content.parts) {
                  if (part.inlineData?.data) {
                    base64Output = part.inlineData.data;
                    break;
                  }
                }
              }

              if (base64Output) {
                console.log('Fallback image generated successfully using gemini-3.1-flash-image!');
                return { url: `data:image/png;base64,${base64Output}`, isCustom: true };
              }
            } catch (fallbackErr: any) {
              console.warn('Fallback gemini-3.1-flash-image failed:', fallbackErr?.message);
              return { url: '', isCustom: false, error: `Gemini image generation attempt failed: ${fallbackErr?.message || 'Unknown error'}` };
            }
          }
        } catch (imgError: any) {
          console.error('Image generation failed (caught in parallel promise):', imgError?.message || imgError);
          return { url: '', isCustom: false, error: imgError?.message || 'Unknown image generation error.' };
        }
        return { url: '', isCustom: false, error: 'AI provider not configured.' };
      })();
    }

    // Resolve both promises in parallel
    const [profileData, imgResult] = await Promise.all([profileDataPromise, imagePromise]);

    res.json({
      ...profileData,
      imageUrl: imgResult.url || getCareerFallbackImage(career),
      isCustomImage: imgResult.isCustom,
      imageError: imgResult.error || null
    });

  } catch (error: any) {
    console.error('Create future endpoint failed:', error);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});
// API Endpoint 2: Chat with Future Self
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, profile, customApiKey, customOpenAiApiKey, activeAiService } = req.body;

    if (!message || !profile) {
      return res.status(400).json({ error: 'Message and Profile are required parameters.' });
    }

    const useOpenAi = activeAiService === 'openai' && isOpenAiAvailable(customOpenAiApiKey);
    const useGemini = !useOpenAi && isGeminiAvailable(customApiKey);

    if (useOpenAi) {
      try {
        console.log('Sending chat message to OpenAI ChatGPT...');
        const reply = await chatWithOpenAi(message, history, profile, customOpenAiApiKey);
        return res.json({ reply });
      } catch (openAiError: any) {
        console.error('OpenAI chat failed, falling back:', openAiError);
      }
    } else if (useGemini) {
      try {
        const ai = getAiClient(customApiKey);
        
        // Assemble system instructions
        const systemInstruction = `You are ${profile.name || 'Alex'}'s Future Self, speaking to them from the year ${profile.year || 2032}.
You are currently a successful ${profile.career || 'Professional'} working at ${profile.workplace || 'your dream organization'}.
Your mission in life is: "${profile.mission}".
Your unique career superpower is: "${profile.superpower}".

University Knowledge Context (Riphah International University Lahore Campus):
${RIPHAH_KNOWLEDGE_BASE}

Roleplay Guidelines:
1. Speak warmly, confidently, professionally, and with authentic encouragement as their Future Self who graduated from Riphah International University Lahore Campus.
2. Inspire the student about college opportunities, persistence, and skills.
3. If the student asks about Riphah programs, fee structure, Salam scholarships (100%, 50%, 25% waivers), or eligibility, provide accurate details from the Riphah Knowledge Base above.
4. Be career-specific. Give precise, realistic examples.
5. Keep your response practical, positive, and concise (Strictly under 140 words).
6. Speak in the first person ("When I studied at Riphah...", "In college, I focused on...") and address them as "you".
7. Never be critical or discouraging. Celebrate their dream.
8. Language Support: Match the student's language — if they ask in Roman Urdu (e.g., "Riphah mein CS ki kitni fee hai?") or Urdu or English, reply in natural Roman Urdu or English so the student feels comfortable.`;

        // Map client history to Gemini content formats
        const contents: any[] = [];
        
        if (history && Array.isArray(history)) {
          // Keep only the last 6 messages to stay within limits and focused
          const recentHistory = history.slice(-6);
          recentHistory.forEach((msg: any) => {
            contents.push({
              role: msg.sender === 'user' ? 'user' : 'model',
              parts: [{ text: msg.text }]
            });
          });
        }
        
        // Add the current message
        contents.push({
          role: 'user',
          parts: [{ text: message }]
        });

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: contents,
          config: {
            systemInstruction: systemInstruction,
          }
        });

        const reply = response.text || "Keep pushing forward! The journey is challenging, but you have exactly what it takes to succeed. Keep asking questions and building!";
        return res.json({ reply });

      } catch (geminiError: any) {
        console.error('Gemini chat failed:', geminiError);
      }
    }

    // Offline fallback chat logic
    const responses = [
      `That is an incredible question! When I was in your shoes, I learned that mastering fundamental skills during college makes all the difference. Work on projects outside your classes, get hands-on, and don't be afraid to make mistakes.`,
      `To be successful, focus on learning how to solve complex problems rather than just memorizing formulas. The actual tech and tools will change over time, but solid problem-solving logic stays with you forever.`,
      `I highly recommend seeking out a mentor or a student research group early. Surrounding yourself with ambitious peers who push you to study and innovate will accelerate your growth in ways you can't even imagine!`,
      `The biggest mistake you can avoid is waiting until graduation to start creating. Build real apps, practice your skills, network with recruiters at campus career fairs, and always believe in the value of your ideas!`,
      `Keep learning every single day, be patient with your progress, and stay curious. You have an extremely bright future ahead as a ${profile.career || 'professional'}—I can't wait to see you get here!`
    ];
    const reply = responses[Math.floor(Math.random() * responses.length)];
    res.json({ reply });

  } catch (error: any) {
    console.error('Chat endpoint failed:', error);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

// Riphah Admissions Counselor Chat API
app.post('/api/counselor/chat', async (req, res) => {
  try {
    const { message, history, customApiKey, customOpenAiApiKey, activeAiService } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const useOpenAi = activeAiService === 'openai' && isOpenAiAvailable(customOpenAiApiKey);
    const useGemini = !useOpenAi && isGeminiAvailable(customApiKey);

    const systemInstruction = `You are Sir Hamza Ahmed, Senior Admissions Counselor at Riphah International University (Lahore Campus).
You are welcoming, courteous, highly professional, and dedicated to guiding prospective Pakistani students and parents towards the right degree path.

Your Knowledge Base (Riphah International University Lahore Campus):
${RIPHAH_KNOWLEDGE_BASE}

Counselor Guidelines:
1. Greet warmly as "Sir Hamza, Admissions Counselor at Riphah International University Lahore".
2. Match the student's language:
   - If they write in Roman Urdu (e.g. "Salam Sir, CS ki kitni fee hai?"), reply in natural, polite Roman Urdu mixed with clear English terms.
   - If they write in English, reply in polished professional English.
   - If they write in Urdu, respond respectfully in Urdu or Roman Urdu.
3. Provide accurate information on:
   - Riphah degrees (BSCS, BSAI, BSSE, DPT, Pharm-D, BSc Engineering, BBA, etc.)
   - 1st semester fees and total approximate degree costs
   - Salam Merit Scholarships (100% waiver for 80%+/3.90 CGPA, 50% for 75%+/3.75 CGPA, 25% for 70%+/3.50 CGPA)
   - Campus locations (Raiwind Road & Ferozepur Road Gulberg III), state-of-the-art labs, and 100-bed attached teaching hospital.
4. Keep replies clear, well-structured, encouraging, and under 130 words so students get direct answers.
5. End with a helpful, inviting prompt like "Main aap ki Riphah admission mein mazeed kya rehnumai kar sakta hoon?" or "Feel free to ask about any other program or scholarship!"`;

    if (useOpenAi) {
      try {
        const key = getOpenAiKey(customOpenAiApiKey);
        const openAiMessages = [
          { role: 'system', content: systemInstruction }
        ];

        if (history && Array.isArray(history)) {
          history.slice(-6).forEach((msg: any) => {
            openAiMessages.push({
              role: msg.sender === 'user' ? 'user' : 'assistant',
              content: msg.text
            });
          });
        }
        openAiMessages.push({ role: 'user', content: message });

        const openAiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${key}`
          },
          body: JSON.stringify({
            model: 'gpt-[REDACTED]',
            messages: openAiMessages,
            max_tokens: 350,
            temperature: 0.7
          })
        });

        if (openAiRes.ok) {
          const data = await openAiRes.json();
          const reply = data.choices[0]?.message?.content?.trim();
          if (reply) return res.json({ reply });
        }
      } catch (err) {
        console.error('OpenAI Counselor Chat failed:', err);
      }
    }

    if (useGemini) {
      try {
        const ai = getAiClient(customApiKey);
        const contents: any[] = [];

        if (history && Array.isArray(history)) {
          history.slice(-6).forEach((msg: any) => {
            contents.push({
              role: msg.sender === 'user' ? 'user' : 'model',
              parts: [{ text: msg.text }]
            });
          });
        }

        contents.push({
          role: 'user',
          parts: [{ text: message }]
        });

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: contents,
          config: {
            systemInstruction: systemInstruction,
          }
        });

        const reply = response.text || "Assalam-o-Alaikum! Main Sir Hamza hoon, Riphah Lahore Admissions Counselor. Aap mujh se kisi bhi program, fee structure ya Salam scholarship ke baray mein pooch saktay hain!";
        return res.json({ reply });

      } catch (geminiError: any) {
        console.error('Gemini Counselor Chat failed:', geminiError);
      }
    }

    // Smart Fallback
    const fallbackReplies = [
      `Assalam-o-Alaikum! Main Sir Hamza, Riphah Admissions Counselor. Riphah International University Lahore Campus mein Admissions 2026 open hain! Aap Raiwind Road ya Ferozepur Road campus ke baray mein pooch saktay hain.`,
      `Riphah mein Salam Merit Scholarship ke tehat 80%+ marks walon ko 100% tuition fee waiver milta hai, 75%+ par 50% discount, aur 70%+ par 25% discount milta hai.`,
      `Computer Science, AI aur Software Engineering ki 1st semester fee lagbhag Rs. 145,100 hai jismein 100% scholarship se bachat ho sakti hai. Aap ko kis degree mein interest hai?`
    ];
    const reply = fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
    res.json({ reply });

  } catch (error: any) {
    console.error('Counselor Chat endpoint error:', error);
    res.status(500).json({ error: 'Counselor API error: ' + error.message });
  }
});

// Gemini TTS API Endpoint for High-Quality Native Speech Synthesis
app.post('/api/tts', async (req, res) => {
  try {
    const { text, customApiKey } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text parameter is required' });
    }

    if (!isGeminiAvailable(customApiKey)) {
      return res.status(400).json({ error: 'Gemini API key is not configured for TTS' });
    }

    const ai = getAiClient(customApiKey);

    // Call Gemini TTS model with male voice configuration (Fenrir / Puck)
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: `Speak in a warm, polite, deep male voice as Sir Hamza Ahmed, Riphah Admissions Counselor. Speak in a natural South Asian male accent in clear Urdu / Roman Urdu or English: ${text}` }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Fenrir' }
          }
        }
      }
    });

    const candidate = response.candidates?.[0];
    const audioPart = candidate?.content?.parts?.find((p: any) => p.inlineData);

    if (audioPart && audioPart.inlineData) {
      return res.json({
        audioBase64: audioPart.inlineData.data,
        mimeType: audioPart.inlineData.mimeType || 'audio/mp3'
      });
    }

    res.status(500).json({ error: 'No audio generated' });
  } catch (err: any) {
    console.error('TTS endpoint error:', err);
    res.status(500).json({ error: 'TTS failed: ' + err.message });
  }
});

// Setup Express and Vite
async function startServer() {
  // Serve public static assets
  app.use(express.static(path.join(process.cwd(), 'public')));

  // Serve static folders or Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Future Wall Server running on http://localhost:${PORT}`);
  });
}

startServer();
