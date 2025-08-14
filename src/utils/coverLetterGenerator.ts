import { ResumeData } from '../types/resume';
import { detectLanguage, translate, formatDate } from './languageDetector';
import { extractJobKeywords } from './keywordExtractor';
import { extractCompanyName, getDefaultCompanyName } from './companyExtractor';
import { extractPosition, getDefaultPosition } from './positionExtractor';
import { extractBudget, extractTimeline } from './budgetTimelineExtractor';
import { calculateExperienceYears } from './experienceUtils';
import { analyzeProjectType, analyzeServiceType } from './projectTypeAnalyzer';
import {
  generateUzbekKeywordCoverLetter,
  generateEnglishKeywordCoverLetter,
  generateRussianKeywordCoverLetter,
  generateTurkishKeywordCoverLetter,
  generateArabicKeywordCoverLetter,
  generateGermanKeywordCoverLetter,
  generateFrenchKeywordCoverLetter,
  generateUzbekKeywordUpworkProposal,
  generateEnglishKeywordUpworkProposal,
  generateRussianKeywordUpworkProposal,
  generateTurkishKeywordUpworkProposal,
  generateArabicKeywordUpworkProposal,
  generateGermanKeywordUpworkProposal,
  generateFrenchKeywordUpworkProposal,
  generateUzbekKeywordKworkDescription,
  generateEnglishKeywordKworkDescription,
  generateRussianKeywordKworkDescription,
  generateTurkishKeywordKworkDescription,
  generateArabicKeywordKworkDescription,
  generateGermanKeywordKworkDescription,
  generateFrenchKeywordKworkDescription,
} from './coverLetterTemplates';

export const generateCoverLetter = async (
  resumeData: ResumeData,
  jobPosting: string
): Promise<string> => {
  const { personalInfo, experiences, skills } = resumeData;
  const detectedLang = detectLanguage(jobPosting);

  // Kalit so'zlarni aniqlash
  const keywords = extractJobKeywords(jobPosting);

  // Kompaniya nomini aniqlash
  const company = extractCompanyName(jobPosting, detectedLang);

  // Lavozimni aniqlash
  const position = extractPosition(jobPosting, detectedLang);

  // Foydalanuvchi ko'nikmalaridan mos keladiganlarini topish
  const relevantSkills = skills
    .filter((skill) =>
      keywords.some(
        (keyword) =>
          skill.name.toLowerCase().includes(keyword.toLowerCase()) ||
          keyword.toLowerCase().includes(skill.name.toLowerCase())
      )
    )
    .slice(0, 5)
    .map((skill) => skill.name);

  // Tajriba yillarini hisoblash
  const experienceYears = calculateExperienceYears(experiences);

  return generateKeywordOptimizedCoverLetter(detectedLang, {
    personalInfo,
    experiences,
    company,
    position,
    relevantSkills,
    experienceYears,
    keywords: keywords.slice(0, 8),
    jobPosting,
  });
};

export const generateUpworkProposal = async (
  resumeData: ResumeData,
  jobPosting: string
): Promise<string> => {
  const { personalInfo, experiences, skills } = resumeData;
  const detectedLang = detectLanguage(jobPosting);

  // Kalit so'zlarni aniqlash
  const keywords = extractJobKeywords(jobPosting);

  // Loyiha turini aniqlash
  const projectType = analyzeProjectType(jobPosting, detectedLang);
  const budget = extractBudget(jobPosting);
  const timeline = extractTimeline(jobPosting);

  // Mos keladigan ko'nikmalar
  const relevantSkills = skills
    .filter((skill) =>
      keywords.some((keyword) =>
        skill.name.toLowerCase().includes(keyword.toLowerCase())
      )
    )
    .slice(0, 4)
    .map((skill) => skill.name);

  const latestExperience = experiences[0];

  return generateKeywordOptimizedUpworkProposal(detectedLang, {
    personalInfo,
    latestExperience,
    relevantSkills,
    projectType,
    keywords: keywords.slice(0, 6),
    budget,
    timeline,
    jobPosting,
  });
};

export const generateKworkDescription = async (
  resumeData: ResumeData,
  serviceDescription: string
): Promise<string> => {
  const { personalInfo, experiences, skills } = resumeData;
  const detectedLang = detectLanguage(serviceDescription);

  const keywords = extractJobKeywords(serviceDescription);
  const serviceType = analyzeServiceType(serviceDescription, detectedLang);
  const relevantSkills = skills.slice(0, 5).map((skill) => skill.name);

  return generateKeywordOptimizedKworkDescription(detectedLang, {
    personalInfo,
    experiences,
    relevantSkills,
    serviceType,
    keywords: keywords.slice(0, 6),
    serviceDescription,
  });
};

// extractBudget va extractTimeline funksiyalari OLIB TASHLANDI

// Yordamchi funksiyalar
// getDefaultCompanyName funksiyasi OLIB TASHLANDI

// Kalit so'zlar bilan optimizatsiya qilingan cover letter
const generateKeywordOptimizedCoverLetter = (
  lang: string,
  data: any
): string => {
  const {
    personalInfo,
    experiences,
    company,
    position,
    relevantSkills,
    experienceYears,
    keywords,
  } = data;

  const templates = {
    uz: generateUzbekKeywordCoverLetter,
    en: generateEnglishKeywordCoverLetter,
    ru: generateRussianKeywordCoverLetter,
    tr: generateTurkishKeywordCoverLetter,
    ar: generateArabicKeywordCoverLetter,
    de: generateGermanKeywordCoverLetter,
    fr: generateFrenchKeywordCoverLetter,
  };

  const generator = templates[lang as keyof typeof templates] || templates.en;
  return generator(data);
};

// Kalit so'zlar bilan optimizatsiya qilingan Upwork proposal
const generateKeywordOptimizedUpworkProposal = (
  lang: string,
  data: any
): string => {
  const templates = {
    uz: generateUzbekKeywordUpworkProposal,
    en: generateEnglishKeywordUpworkProposal,
    ru: generateRussianKeywordUpworkProposal,
    tr: generateTurkishKeywordUpworkProposal,
    ar: generateArabicKeywordUpworkProposal,
    de: generateGermanKeywordUpworkProposal,
    fr: generateFrenchKeywordUpworkProposal,
  };

  const generator = templates[lang as keyof typeof templates] || templates.en;
  return generator(data);
};

// Kalit so'zlar bilan optimizatsiya qilingan Kwork description
const generateKeywordOptimizedKworkDescription = (
  lang: string,
  data: any
): string => {
  const templates = {
    uz: generateUzbekKeywordKworkDescription,
    en: generateEnglishKeywordKworkDescription,
    ru: generateRussianKeywordKworkDescription,
    tr: generateTurkishKeywordKworkDescription,
    ar: generateArabicKeywordKworkDescription,
    de: generateGermanKeywordKworkDescription,
    fr: generateFrenchKeywordKworkDescription,
  };

  const generator = templates[lang as keyof typeof templates] || templates.en;
  return generator(data);
};

// Barcha generate*Keyword*CoverLetter, generate*Keyword*UpworkProposal, generate*Keyword*KworkDescription funksiyalari OLIB TASHLANDI
