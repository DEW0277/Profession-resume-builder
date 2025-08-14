// Til aniqlash va tarjima funksiyalari
export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
}

export const supportedLanguages: LanguageConfig[] = [
  { code: 'uz', name: 'Uzbek', nativeName: 'O\'zbekcha', direction: 'ltr' },
  { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', direction: 'ltr' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', direction: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', direction: 'rtl' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', direction: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', direction: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', direction: 'ltr' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', direction: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', direction: 'ltr' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', direction: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', direction: 'ltr' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', direction: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr' }
];

// Til aniqlash funksiyasi
export const detectLanguage = (text: string): string => {
  const cleanText = text.toLowerCase().trim();
  
  // O'zbek tili kalitlari
  const uzbekKeywords = [
    'ish', 'ishchi', 'kompaniya', 'maosh', 'tajriba', 'malaka', 'ko\'nikma',
    'dasturchi', 'muhandis', 'menejer', 'talab', 'shart', 'vazifa',
    'toshkent', 'samarqand', 'buxoro', 'andijon', 'farg\'ona', 'namangan',
    'yil', 'oy', 'kun', 'soat', 'ming', 'million', 'so\'m'
  ];

  // Ingliz tili kalitlari
  const englishKeywords = [
    'job', 'work', 'company', 'salary', 'experience', 'skills', 'developer',
    'engineer', 'manager', 'requirements', 'responsibilities', 'position',
    'remote', 'full-time', 'part-time', 'freelance', 'contract',
    'years', 'months', 'hours', 'usd', 'eur', 'gbp'
  ];

  // Rus tili kalitlari
  const russianKeywords = [
    'работа', 'компания', 'зарплата', 'опыт', 'навыки', 'разработчик',
    'инженер', 'менеджер', 'требования', 'обязанности', 'должность',
    'удаленно', 'полный', 'частичный', 'фриланс', 'контракт',
    'лет', 'месяцев', 'часов', 'рублей', 'тысяч'
  ];

  // Turk tili kalitlari
  const turkishKeywords = [
    'iş', 'çalışma', 'şirket', 'maaş', 'deneyim', 'beceri', 'geliştirici',
    'mühendis', 'müdür', 'gereksinimler', 'sorumluluklar', 'pozisyon',
    'uzaktan', 'tam zamanlı', 'yarı zamanlı', 'freelance', 'sözleşme',
    'yıl', 'ay', 'saat', 'lira', 'bin'
  ];

  // Arab tili kalitlari
  const arabicKeywords = [
    'عمل', 'وظيفة', 'شركة', 'راتب', 'خبرة', 'مهارات', 'مطور',
    'مهندس', 'مدير', 'متطلبات', 'مسؤوليات', 'منصب',
    'عن بعد', 'دوام كامل', 'دوام جزئي', 'مستقل', 'عقد',
    'سنة', 'شهر', 'ساعة', 'ريال', 'درهم'
  ];

  // Nemis tili kalitlari
  const germanKeywords = [
    'arbeit', 'job', 'unternehmen', 'gehalt', 'erfahrung', 'fähigkeiten',
    'entwickler', 'ingenieur', 'manager', 'anforderungen', 'aufgaben',
    'position', 'remote', 'vollzeit', 'teilzeit', 'freelance',
    'jahre', 'monate', 'stunden', 'euro', 'tausend'
  ];

  // Fransuz tili kalitlari
  const frenchKeywords = [
    'travail', 'emploi', 'entreprise', 'salaire', 'expérience', 'compétences',
    'développeur', 'ingénieur', 'manager', 'exigences', 'responsabilités',
    'poste', 'télétravail', 'temps plein', 'temps partiel', 'freelance',
    'années', 'mois', 'heures', 'euro', 'mille'
  ];

  // Hisoblagichlar
  let uzbekCount = 0;
  let englishCount = 0;
  let russianCount = 0;
  let turkishCount = 0;
  let arabicCount = 0;
  let germanCount = 0;
  let frenchCount = 0;

  // Har bir til uchun kalit so'zlarni sanash
  uzbekKeywords.forEach(keyword => {
    if (cleanText.includes(keyword)) uzbekCount++;
  });

  englishKeywords.forEach(keyword => {
    if (cleanText.includes(keyword)) englishCount++;
  });

  russianKeywords.forEach(keyword => {
    if (cleanText.includes(keyword)) russianCount++;
  });

  turkishKeywords.forEach(keyword => {
    if (cleanText.includes(keyword)) turkishCount++;
  });

  arabicKeywords.forEach(keyword => {
    if (cleanText.includes(keyword)) arabicCount++;
  });

  germanKeywords.forEach(keyword => {
    if (cleanText.includes(keyword)) germanCount++;
  });

  frenchKeywords.forEach(keyword => {
    if (cleanText.includes(keyword)) frenchCount++;
  });

  // Kirill alifbosini tekshirish (rus tili uchun)
  const cyrillicPattern = /[а-яё]/i;
  if (cyrillicPattern.test(cleanText)) {
    russianCount += 5;
  }

  // Arab alifbosini tekshirish
  const arabicPattern = /[\u0600-\u06FF]/;
  if (arabicPattern.test(cleanText)) {
    arabicCount += 5;
  }

  // Eng ko'p uchraydigan tilni aniqlash
  const counts = {
    uz: uzbekCount,
    en: englishCount,
    ru: russianCount,
    tr: turkishCount,
    ar: arabicCount,
    de: germanCount,
    fr: frenchCount
  };

  const maxCount = Math.max(...Object.values(counts));
  const detectedLang = Object.keys(counts).find(lang => counts[lang as keyof typeof counts] === maxCount);

  // Agar hech qanday til aniqlanmasa, ingliz tilini qaytarish
  return detectedLang || 'en';
};

// Tarjima lug'atlari
export const translations = {
  // Resume bo'limlari
  sections: {
    personalInfo: {
      uz: 'Shaxsiy ma\'lumotlar',
      en: 'Personal Information',
      ru: 'Личная информация',
      tr: 'Kişisel Bilgiler',
      ar: 'المعلومات الشخصية',
      de: 'Persönliche Informationen',
      fr: 'Informations personnelles',
      es: 'Información personal',
      it: 'Informazioni personali',
      pt: 'Informações pessoais',
      zh: '个人信息',
      ja: '個人情報',
      ko: '개인정보',
      hi: 'व्यक्तिगत जानकारी'
    },
    professionalSummary: {
      uz: 'Professional xulosa',
      en: 'Professional Summary',
      ru: 'Профессиональное резюме',
      tr: 'Profesyonel Özet',
      ar: 'الملخص المهني',
      de: 'Berufliche Zusammenfassung',
      fr: 'Résumé professionnel',
      es: 'Resumen profesional',
      it: 'Riassunto professionale',
      pt: 'Resumo profissional',
      zh: '专业总结',
      ja: 'プロフェッショナル要約',
      ko: '전문 요약',
      hi: 'व्यावसायिक सारांश'
    },
    workExperience: {
      uz: 'Ish tajribasi',
      en: 'Work Experience',
      ru: 'Опыт работы',
      tr: 'İş Deneyimi',
      ar: 'خبرة العمل',
      de: 'Berufserfahrung',
      fr: 'Expérience professionnelle',
      es: 'Experiencia laboral',
      it: 'Esperienza lavorativa',
      pt: 'Experiência profissional',
      zh: '工作经验',
      ja: '職歴',
      ko: '경력',
      hi: 'कार्य अनुभव'
    },
    education: {
      uz: 'Ta\'lim',
      en: 'Education',
      ru: 'Образование',
      tr: 'Eğitim',
      ar: 'التعليم',
      de: 'Bildung',
      fr: 'Éducation',
      es: 'Educación',
      it: 'Istruzione',
      pt: 'Educação',
      zh: '教育',
      ja: '学歴',
      ko: '교육',
      hi: 'शिक्षा'
    },
    skills: {
      uz: 'Ko\'nikmalar',
      en: 'Skills',
      ru: 'Навыки',
      tr: 'Beceriler',
      ar: 'المهارات',
      de: 'Fähigkeiten',
      fr: 'Compétences',
      es: 'Habilidades',
      it: 'Competenze',
      pt: 'Habilidades',
      zh: '技能',
      ja: 'スキル',
      ko: '기술',
      hi: 'कौशल'
    }
  },
  
  // Vaqt ifodalari
  time: {
    present: {
      uz: 'Hozir',
      en: 'Present',
      ru: 'Настоящее время',
      tr: 'Şu an',
      ar: 'الحاضر',
      de: 'Gegenwart',
      fr: 'Présent',
      es: 'Presente',
      it: 'Presente',
      pt: 'Presente',
      zh: '至今',
      ja: '現在',
      ko: '현재',
      hi: 'वर्तमान'
    },
    months: {
      uz: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
      tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
      ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      fr: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
      es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
      it: ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'],
      pt: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
      zh: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
      ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
      hi: ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']
    }
  },

  // Cover letter shablonlari
  coverLetterTemplates: {
    greeting: {
      uz: 'Hurmatli {company} jamoasi,',
      en: 'Dear {company} Team,',
      ru: 'Уважаемая команда {company},',
      tr: 'Sayın {company} Ekibi,',
      ar: 'فريق {company} المحترم،',
      de: 'Liebes {company} Team,',
      fr: 'Chère équipe {company},',
      es: 'Estimado equipo de {company},',
      it: 'Caro team di {company},',
      pt: 'Cara equipe da {company},',
      zh: '尊敬的{company}团队，',
      ja: '{company}チームの皆様、',
      ko: '{company} 팀 여러분께,',
      hi: 'प्रिय {company} टीम,'
    },
    closing: {
      uz: 'Hurmat bilan,',
      en: 'Best regards,',
      ru: 'С уважением,',
      tr: 'Saygılarımla,',
      ar: 'مع أطيب التحيات،',
      de: 'Mit freundlichen Grüßen,',
      fr: 'Cordialement,',
      es: 'Atentamente,',
      it: 'Cordiali saluti,',
      pt: 'Atenciosamente,',
      zh: '此致敬礼，',
      ja: '敬具、',
      ko: '감사합니다,',
      hi: 'सादर,'
    }
  }
};

// Tarjima funksiyasi
export const translate = (key: string, language: string, params?: Record<string, string>): string => {
  const keys = key.split('.');
  let value: any = translations;
  
  for (const k of keys) {
    value = value?.[k];
  }
  
  if (typeof value === 'object' && value[language]) {
    let result = value[language];
    
    // Parametrlarni almashtirish
    if (params) {
      Object.keys(params).forEach(param => {
        result = result.replace(`{${param}}`, params[param]);
      });
    }
    
    return result;
  }
  
  return key; // Agar tarjima topilmasa, kalitni qaytarish
};

// Sana formatlash funksiyasi
export const formatDate = (dateString: string, language: string): string => {
  if (!dateString) return '';
  
  const [year, month] = dateString.split('-');
  const monthIndex = parseInt(month) - 1;
  const months = translations.time.months[language as keyof typeof translations.time.months] || translations.time.months.en;
  
  return `${months[monthIndex]} ${year}`;
};