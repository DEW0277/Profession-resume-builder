// Professional tarjima xizmati
import { ResumeData } from '../types/resume';
import { detectLanguage } from './languageDetector';

interface TranslationRequest {
  text: string;
  fromLang: string;
  toLang: string;
}

// Asosiy tarjima funksiyasi
export const translateText = async (text: string, fromLang: string, toLang: string): Promise<string> => {
  // Agar tillar bir xil bo'lsa, asl matnni qaytarish
  if (fromLang === toLang) return text;
  
  try {
    // Bu yerda real tarjima API'si ishlatilishi mumkin
    // Hozircha oddiy tarjima lug'atidan foydalanamiz
    return await performTranslation(text, fromLang, toLang);
  } catch (error) {
    console.error('Translation failed:', error);
    return text; // Xatolik bo'lsa, asl matnni qaytarish
  }
};

// Resume ma'lumotlarini tarjima qilish
export const translateResumeData = async (
  resumeData: ResumeData, 
  targetLanguage: string
): Promise<ResumeData> => {
  const sourceLanguage = detectUserDataLanguage(resumeData);
  
  if (sourceLanguage === targetLanguage) {
    return resumeData;
  }

  try {
    const translatedData: ResumeData = {
      personalInfo: {
        ...resumeData.personalInfo,
        summary: await translateText(resumeData.personalInfo.summary, sourceLanguage, targetLanguage)
      },
      experiences: await Promise.all(
        resumeData.experiences.map(async (exp) => ({
          ...exp,
          position: await translateText(exp.position, sourceLanguage, targetLanguage),
          company: exp.company, // Kompaniya nomi odatda tarjima qilinmaydi
          location: await translateText(exp.location, sourceLanguage, targetLanguage),
          description: await translateText(exp.description, sourceLanguage, targetLanguage)
        }))
      ),
      education: await Promise.all(
        resumeData.education.map(async (edu) => ({
          ...edu,
          degree: await translateText(edu.degree, sourceLanguage, targetLanguage),
          institution: edu.institution, // Muassasa nomi odatda tarjima qilinmaydi
          location: await translateText(edu.location, sourceLanguage, targetLanguage)
        }))
      ),
      skills: await Promise.all(
        resumeData.skills.map(async (skill) => ({
          ...skill,
          name: await translateText(skill.name, sourceLanguage, targetLanguage),
          level: await translateSkillLevel(skill.level, targetLanguage)
        }))
      )
    };

    return translatedData;
  } catch (error) {
    console.error('Resume translation failed:', error);
    return resumeData;
  }
};

// Foydalanuvchi ma'lumotlari tilini aniqlash
const detectUserDataLanguage = (resumeData: ResumeData): string => {
  const textSamples = [
    resumeData.personalInfo.summary,
    ...resumeData.experiences.map(exp => exp.description),
    ...resumeData.skills.map(skill => skill.name)
  ].filter(Boolean);

  const combinedText = textSamples.join(' ');
  return detectLanguage(combinedText);
};

// Ko'nikma darajasini tarjima qilish
const translateSkillLevel = async (level: string, targetLang: string): Promise<string> => {
  const skillLevels = {
    'Boshlang\'ich': {
      uz: 'Boshlang\'ich',
      en: 'Beginner',
      ru: 'Начальный',
      tr: 'Başlangıç',
      ar: 'مبتدئ',
      de: 'Anfänger',
      fr: 'Débutant',
      es: 'Principiante',
      it: 'Principiante',
      pt: 'Iniciante',
      zh: '初级',
      ja: '初心者',
      ko: '초급',
      hi: 'शुरुआती'
    },
    'O\'rta': {
      uz: 'O\'rta',
      en: 'Intermediate',
      ru: 'Средний',
      tr: 'Orta',
      ar: 'متوسط',
      de: 'Mittelstufe',
      fr: 'Intermédiaire',
      es: 'Intermedio',
      it: 'Intermedio',
      pt: 'Intermediário',
      zh: '中级',
      ja: '中級',
      ko: '중급',
      hi: 'मध्यम'
    },
    'Yuqori': {
      uz: 'Yuqori',
      en: 'Advanced',
      ru: 'Продвинутый',
      tr: 'İleri',
      ar: 'متقدم',
      de: 'Fortgeschritten',
      fr: 'Avancé',
      es: 'Avanzado',
      it: 'Avanzato',
      pt: 'Avançado',
      zh: '高级',
      ja: '上級',
      ko: '고급',
      hi: 'उन्नत'
    },
    'Ekspert': {
      uz: 'Ekspert',
      en: 'Expert',
      ru: 'Эксперт',
      tr: 'Uzman',
      ar: 'خبير',
      de: 'Experte',
      fr: 'Expert',
      es: 'Experto',
      it: 'Esperto',
      pt: 'Especialista',
      zh: '专家',
      ja: 'エキスパート',
      ko: '전문가',
      hi: 'विशेषज्ञ'
    }
  };

  const levelTranslations = skillLevels[level as keyof typeof skillLevels];
  return levelTranslations?.[targetLang as keyof typeof levelTranslations] || level;
};

// Oddiy tarjima funksiyasi (real API o'rniga)
const performTranslation = async (text: string, fromLang: string, toLang: string): Promise<string> => {
  if (!text || !text.trim()) return text;
  
  // Agar tillar bir xil bo'lsa, asl matnni qaytarish
  if (fromLang === toLang) return text;
  
  try {
    const commonTranslations = {
      // Ish lavozimlar
      'Frontend Developer': {
        uz: 'Frontend Dasturchi',
        ru: 'Frontend Разработчик',
        tr: 'Frontend Geliştirici',
        ar: 'مطور الواجهة الأمامية',
        de: 'Frontend-Entwickler',
        fr: 'Développeur Frontend'
      },
      'Backend Developer': {
        uz: 'Backend Dasturchi',
        ru: 'Backend Разработчик',
        tr: 'Backend Geliştirici',
        ar: 'مطور الخلفية',
        de: 'Backend-Entwickler',
        fr: 'Développeur Backend'
      },
      'Full Stack Developer': {
        uz: 'Full Stack Dasturchi',
        ru: 'Full Stack Разработчик',
        tr: 'Full Stack Geliştirici',
        ar: 'مطور متكامل',
        de: 'Full Stack Entwickler',
        fr: 'Développeur Full Stack'
      },
      'Software Engineer': {
        uz: 'Dasturiy ta\'minot muhandisi',
        ru: 'Инженер-программист',
        tr: 'Yazılım Mühendisi',
        ar: 'مهندس برمجيات',
        de: 'Software-Ingenieur',
        fr: 'Ingénieur logiciel'
      },
      'UI/UX Designer': {
        uz: 'UI/UX Dizayner',
        ru: 'UI/UX Дизайнер',
        tr: 'UI/UX Tasarımcı',
        ar: 'مصمم واجهة المستخدم',
        de: 'UI/UX Designer',
        fr: 'Designer UI/UX'
      },
      'Project Manager': {
        uz: 'Loyiha menejeri',
        ru: 'Менеджер проектов',
        tr: 'Proje Yöneticisi',
        ar: 'مدير المشروع',
        de: 'Projektmanager',
        fr: 'Chef de projet'
      },
      'Data Analyst': {
        uz: 'Ma\'lumotlar tahlilchisi',
        ru: 'Аналитик данных',
        tr: 'Veri Analisti',
        ar: 'محلل البيانات',
        de: 'Datenanalyst',
        fr: 'Analyste de données'
      },
      'DevOps Engineer': {
        uz: 'DevOps muhandisi',
        ru: 'DevOps инженер',
        tr: 'DevOps Mühendisi',
        ar: 'مهندس DevOps',
        de: 'DevOps-Ingenieur',
        fr: 'Ingénieur DevOps'
      },

      // Ta'lim darajalari
      'Bachelor': {
        uz: 'Bakalavr',
        ru: 'Бакалавр',
        tr: 'Lisans',
        ar: 'بكالوريوس',
        de: 'Bachelor',
        fr: 'Licence'
      },
      'Master': {
        uz: 'Magistr',
        ru: 'Магистр',
        tr: 'Yüksek Lisans',
        ar: 'ماجستير',
        de: 'Master',
        fr: 'Master'
      },
      'PhD': {
        uz: 'Doktor',
        ru: 'Доктор наук',
        tr: 'Doktora',
        ar: 'دكتوراه',
        de: 'Doktor',
        fr: 'Doctorat'
      },

      // Shaharlar
      'Tashkent': {
        uz: 'Toshkent',
        en: 'Tashkent',
        ru: 'Ташкент',
        tr: 'Taşkent',
        ar: 'طشقند',
        de: 'Taschkent',
        fr: 'Tachkent'
      },
      'Samarkand': {
        uz: 'Samarqand',
        en: 'Samarkand',
        ru: 'Самарканд',
        tr: 'Semerkand',
        ar: 'سمرقند',
        de: 'Samarkand',
        fr: 'Samarcande'
      },

      // Umumiy so'zlar
      'experience': {
        uz: 'tajriba',
        ru: 'опыт',
        tr: 'deneyim',
        ar: 'خبرة',
        de: 'Erfahrung',
        fr: 'expérience'
      },
      'skills': {
        uz: 'ko\'nikmalar',
        ru: 'навыки',
        tr: 'beceriler',
        ar: 'مهارات',
        de: 'Fähigkeiten',
        fr: 'compétences'
      },
      'education': {
        uz: 'ta\'lim',
        ru: 'образование',
        tr: 'eğitim',
        ar: 'تعليم',
        de: 'Bildung',
        fr: 'éducation'
      },
      'company': {
        uz: 'kompaniya',
        ru: 'компания',
        tr: 'şirket',
        ar: 'شركة',
        de: 'Unternehmen',
        fr: 'entreprise'
      }
    };
    
    // Matnni so'zlarga bo'lish va har birini tarjima qilishga harakat qilish
    const words = text.split(/\s+/);
    const translatedWords = words.map(word => {
      const cleanWord = word.toLowerCase().replace(/[^\w]/g, '');
      
      // Aniq tarjimani qidirish
      for (const [key, translations] of Object.entries(commonTranslations)) {
        if (key.toLowerCase() === cleanWord || cleanWord.includes(key.toLowerCase())) {
          const translation = translations[toLang as keyof typeof translations];
          if (translation) {
            return word.replace(new RegExp(key, 'gi'), translation);
          }
        }
      }
      
      // Agar aniq tarjima topilmasa, asl so'zni qaytarish
      return word;
    });
    
    const result = translatedWords.join(' ');
    
    // Agar hech qanday o'zgarish bo'lmagan bo'lsa, oddiy tarjima qilish
    if (result === text) {
      return performSimpleTranslation(text, fromLang, toLang);
    }
    
    return result;
  } catch (error) {
    console.error('Translation failed:', error);
    return text;
  }
};

// Oddiy tarjima (asosiy so'zlar uchun)
const performSimpleTranslation = (text: string, fromLang: string, toLang: string): string => {
  const simpleTranslations: Record<string, Record<string, string>> = {
    // O'zbekchadan boshqa tillarga
    'tajriba': { en: 'experience', ru: 'опыт', tr: 'deneyim' },
    'dasturchi': { en: 'developer', ru: 'разработчик', tr: 'geliştirici' },
    'muhandis': { en: 'engineer', ru: 'инженер', tr: 'mühendis' },
    'loyiha': { en: 'project', ru: 'проект', tr: 'proje' },
    'kompaniya': { en: 'company', ru: 'компания', tr: 'şirket' },
    'ish': { en: 'work', ru: 'работа', tr: 'iş' },
    
    // Inglizchadan boshqa tillarga
    'experience': { uz: 'tajriba', ru: 'опыт', tr: 'deneyim' },
    'developer': { uz: 'dasturchi', ru: 'разработчик', tr: 'geliştirici' },
    'engineer': { uz: 'muhandis', ru: 'инженер', tr: 'mühendis' },
    'project': { uz: 'loyiha', ru: 'проект', tr: 'proje' },
    'company': { uz: 'kompaniya', ru: 'компания', tr: 'şirket' },
    'work': { uz: 'ish', ru: 'работа', tr: 'iş' }
  };
  
  let translatedText = text;
  
  Object.entries(simpleTranslations).forEach(([word, translations]) => {
    if (translatedText.toLowerCase().includes(word.toLowerCase())) {
      const translation = translations[toLang];
      if (translation) {
        const regex = new RegExp(word, 'gi');
        translatedText = translatedText.replace(regex, translation);
      }
    }
  });

  return translatedText;
};

// Matn tilini aniqlash va kerakli bo'lsa tarjima qilish
export const smartTranslate = async (
  text: string, 
  targetLanguage: string
): Promise<string> => {
  if (!text || !text.trim()) return text;
  
  const detectedLang = detectLanguage(text);
  
  if (detectedLang === targetLanguage) {
    return text;
  }
  
  return await translateText(text, detectedLang, targetLanguage);
};

// Professional matnlar uchun maxsus tarjima
export const translateProfessionalText = async (
  text: string,
  context: 'summary' | 'experience' | 'education' | 'skills',
  targetLanguage: string
): Promise<string> => {
  const detectedLang = detectLanguage(text);
  
  if (detectedLang === targetLanguage) {
    return text;
  }

  // Kontekstga qarab maxsus tarjima qoidalarini qo'llash
  switch (context) {
    case 'summary':
      return await translateSummary(text, detectedLang, targetLanguage);
    case 'experience':
      return await translateExperience(text, detectedLang, targetLanguage);
    case 'education':
      return await translateEducation(text, detectedLang, targetLanguage);
    case 'skills':
      return await translateSkills(text, detectedLang, targetLanguage);
    default:
      return await translateText(text, detectedLang, targetLanguage);
  }
};

// Professional xulosa tarjimasi
const translateSummary = async (text: string, fromLang: string, toLang: string): Promise<string> => {
  // Professional xulosa uchun maxsus tarjima qoidalari
  return await performTranslation(text, fromLang, toLang);
};

// Ish tajribasi tarjimasi
const translateExperience = async (text: string, fromLang: string, toLang: string): Promise<string> => {
  // Ish tajribasi uchun maxsus tarjima qoidalari
  return await performTranslation(text, fromLang, toLang);
};

// Ta'lim tarjimasi
const translateEducation = async (text: string, fromLang: string, toLang: string): Promise<string> => {
  // Ta'lim uchun maxsus tarjima qoidalari
  return await performTranslation(text, fromLang, toLang);
};

// Ko'nikmalar tarjimasi
const translateSkills = async (text: string, fromLang: string, toLang: string): Promise<string> => {
  // Ko'nikmalar uchun maxsus tarjima qoidalari
  return await performTranslation(text, fromLang, toLang);
};