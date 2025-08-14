// AI content validation and scoring utility
export interface ContentValidationResult {
  score: number;
  feedback: string[];
  suggestions: string[];
  strengths: string[];
  improvements: string[];
  keywordOptimization: number;
  professionalTone: number;
  clarity: number;
  relevance: number;
}

export interface ValidationCriteria {
  context: 'summary' | 'experience' | 'education' | 'skills' | 'cover-letter';
  jobKeywords?: string[];
  targetLanguage?: string;
}

// Matn sifatini baholash
export const validateContent = async (
  content: string,
  criteria: ValidationCriteria
): Promise<ContentValidationResult> => {
  if (!content || content.trim().length === 0) {
    return {
      score: 0,
      feedback: ['Matn kiritilmagan'],
      suggestions: ['Iltimos, matn kiriting'],
      strengths: [],
      improvements: ['Matn qo\'shing'],
      keywordOptimization: 0,
      professionalTone: 0,
      clarity: 0,
      relevance: 0
    };
  }

  const result = await analyzeContent(content, criteria);
  return result;
};

// Matn tahlili
const analyzeContent = async (
  content: string,
  criteria: ValidationCriteria
): Promise<ContentValidationResult> => {
  try {
    const analysis = {
      keywordOptimization: analyzeKeywordOptimization(content, criteria.jobKeywords || []),
      professionalTone: analyzeProfessionalTone(content, criteria.context),
      clarity: analyzeClarity(content),
      relevance: analyzeRelevance(content, criteria.context),
      length: analyzeLength(content, criteria.context),
      grammar: analyzeGrammar(content),
      structure: analyzeStructure(content, criteria.context)
    };

    const overallScore = calculateOverallScore(analysis);
    const feedback = generateFeedback(analysis, criteria);
    const suggestions = generateSuggestions(analysis, criteria);
    const strengths = identifyStrengths(analysis);
    const improvements = identifyImprovements(analysis);

    return {
      score: overallScore,
      feedback,
      suggestions,
      strengths,
      improvements,
      keywordOptimization: analysis.keywordOptimization,
      professionalTone: analysis.professionalTone,
      clarity: analysis.clarity,
      relevance: analysis.relevance
    };
  } catch (error) {
    console.error('Content analysis failed:', error);
    return {
      score: 50,
      feedback: ['Tahlil qilishda xatolik yuz berdi'],
      suggestions: ['Matnni qaytadan tekshiring'],
      strengths: [],
      improvements: ['Matnni yaxshilang'],
      keywordOptimization: 50,
      professionalTone: 50,
      clarity: 50,
      relevance: 50
    };
  }
};

// Kalit so'zlar optimizatsiyasini tahlil qilish
const analyzeKeywordOptimization = (content: string, jobKeywords: string[]): number => {
  if (jobKeywords.length === 0) return 75; // Default score if no keywords provided

  const contentLower = content.toLowerCase();
  const foundKeywords = jobKeywords.filter(keyword => 
    contentLower.includes(keyword.toLowerCase())
  );

  const keywordDensity = foundKeywords.length / jobKeywords.length;
  
  // Optimal keyword density: 60-80%
  if (keywordDensity >= 0.6 && keywordDensity <= 0.8) return 95;
  if (keywordDensity >= 0.4 && keywordDensity < 0.6) return 80;
  if (keywordDensity >= 0.2 && keywordDensity < 0.4) return 65;
  if (keywordDensity > 0.8) return 70; // Too many keywords (keyword stuffing)
  
  return Math.max(30, keywordDensity * 100);
};

// Professional ohang tahlili
const analyzeProfessionalTone = (content: string, context: string): number => {
  const professionalWords = [
    'professional', 'experienced', 'skilled', 'expertise', 'accomplished',
    'proficient', 'competent', 'qualified', 'certified', 'specialized',
    'professional', 'tajribali', 'malakali', 'mutaxassis', 'sertifikatlangan',
    'профессиональный', 'опытный', 'квалифицированный', 'специалист'
  ];

  const informalWords = [
    'awesome', 'cool', 'super', 'amazing', 'fantastic', 'incredible',
    'zo\'r', 'ajoyib', 'mukammal', 'классный', 'потрясающий'
  ];

  const contentLower = content.toLowerCase();
  const professionalCount = professionalWords.filter(word => 
    contentLower.includes(word)
  ).length;
  
  const informalCount = informalWords.filter(word => 
    contentLower.includes(word)
  ).length;

  let score = 70; // Base score
  score += professionalCount * 5;
  score -= informalCount * 10;

  // Context-specific adjustments
  if (context === 'summary' && content.length > 100) score += 10;
  if (context === 'experience' && content.includes('achieved')) score += 5;

  return Math.min(100, Math.max(20, score));
};

// Aniqlik tahlili
const analyzeClarity = (content: string): number => {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = content.split(/\s+/).filter(w => w.length > 0);
  
  if (sentences.length === 0 || words.length === 0) return 20;

  const avgWordsPerSentence = words.length / sentences.length;
  const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;

  let score = 70;

  // Optimal sentence length: 15-25 words
  if (avgWordsPerSentence >= 15 && avgWordsPerSentence <= 25) score += 15;
  else if (avgWordsPerSentence < 10 || avgWordsPerSentence > 30) score -= 10;

  // Word complexity
  if (avgWordLength >= 4 && avgWordLength <= 6) score += 10;
  else if (avgWordLength > 8) score -= 5;

  // Check for bullet points or structure
  if (content.includes('•') || content.includes('-') || content.includes('*')) score += 5;

  return Math.min(100, Math.max(30, score));
};

// Muvofiqlik tahlili
const analyzeRelevance = (content: string, context: string): number => {
  const contextKeywords = {
    summary: ['experience', 'skills', 'professional', 'expertise', 'background', 'tajriba', 'ko\'nikma', 'professional'],
    experience: ['responsible', 'achieved', 'managed', 'developed', 'implemented', 'mas\'ul', 'erishgan', 'boshqargan'],
    education: ['degree', 'university', 'graduated', 'studied', 'daraja', 'universitet', 'tugatgan'],
    skills: ['proficient', 'experienced', 'knowledge', 'familiar', 'malakali', 'tajribali', 'bilim'],
    'cover-letter': ['interested', 'opportunity', 'position', 'company', 'qiziqish', 'imkoniyat', 'lavozim']
  };

  const relevantWords = contextKeywords[context as keyof typeof contextKeywords] || [];
  const contentLower = content.toLowerCase();
  
  const foundRelevantWords = relevantWords.filter(word => 
    contentLower.includes(word)
  ).length;

  const relevanceScore = (foundRelevantWords / relevantWords.length) * 100;
  return Math.min(100, Math.max(40, relevanceScore));
};

// Uzunlik tahlili
const analyzeLength = (content: string, context: string): number => {
  const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
  
  const optimalLengths = {
    summary: { min: 50, max: 150, optimal: 100 },
    experience: { min: 30, max: 200, optimal: 80 },
    education: { min: 10, max: 50, optimal: 25 },
    skills: { min: 5, max: 30, optimal: 15 },
    'cover-letter': { min: 150, max: 400, optimal: 250 }
  };

  const length = optimalLengths[context as keyof typeof optimalLengths] || optimalLengths.summary;
  
  if (wordCount >= length.min && wordCount <= length.max) {
    const distanceFromOptimal = Math.abs(wordCount - length.optimal);
    return Math.max(70, 100 - (distanceFromOptimal / length.optimal) * 30);
  }
  
  if (wordCount < length.min) return Math.max(30, (wordCount / length.min) * 70);
  if (wordCount > length.max) return Math.max(40, 70 - ((wordCount - length.max) / length.max) * 30);
  
  return 70;
};

// Grammatika tahlili
const analyzeGrammar = (content: string): number => {
  let score = 80; // Base score
  
  // Check for basic grammar issues
  const commonErrors = [
    /\s{2,}/g, // Multiple spaces
    /[.]{2,}/g, // Multiple periods
    /[!]{2,}/g, // Multiple exclamations
    /[?]{2,}/g, // Multiple questions
  ];

  commonErrors.forEach(pattern => {
    const matches = content.match(pattern);
    if (matches) score -= matches.length * 5;
  });

  // Check for proper capitalization
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const properlyCapitalized = sentences.filter(sentence => {
    const trimmed = sentence.trim();
    return trimmed.length > 0 && /^[A-ZА-ЯЁ]/.test(trimmed);
  }).length;

  if (sentences.length > 0) {
    const capitalizationScore = (properlyCapitalized / sentences.length) * 20;
    score += capitalizationScore - 10; // Adjust base
  }

  return Math.min(100, Math.max(40, score));
};

// Struktura tahlili
const analyzeStructure = (content: string, context: string): number => {
  let score = 70;

  // Check for bullet points or lists
  if (content.includes('•') || content.includes('-') || content.includes('*')) {
    score += 15;
  }

  // Check for numbers and metrics
  if (/\d+/.test(content)) {
    score += 10;
  }

  // Check for action verbs (for experience context)
  if (context === 'experience') {
    const actionVerbs = ['developed', 'managed', 'created', 'implemented', 'achieved', 'improved'];
    const hasActionVerbs = actionVerbs.some(verb => content.toLowerCase().includes(verb));
    if (hasActionVerbs) score += 10;
  }

  // Check for proper paragraph structure
  const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0);
  if (paragraphs.length > 1 && context === 'summary') score += 5;

  return Math.min(100, Math.max(50, score));
};

// Umumiy ball hisoblash
const calculateOverallScore = (analysis: any): number => {
  const weights = {
    keywordOptimization: 0.25,
    professionalTone: 0.20,
    clarity: 0.20,
    relevance: 0.15,
    length: 0.10,
    grammar: 0.05,
    structure: 0.05
  };

  let weightedScore = 0;
  Object.keys(weights).forEach(key => {
    weightedScore += analysis[key] * weights[key as keyof typeof weights];
  });

  return Math.round(weightedScore);
};

// Fikr-mulohaza yaratish
const generateFeedback = (analysis: any, criteria: ValidationCriteria): string[] => {
  const feedback: string[] = [];

  if (analysis.keywordOptimization < 60) {
    feedback.push(`🎯 Kalit so'zlar: ${analysis.keywordOptimization}% - Ish elonidagi kalit so'zlarni ko'proq ishlating`);
  } else if (analysis.keywordOptimization > 90) {
    feedback.push(`✅ Kalit so'zlar: ${analysis.keywordOptimization}% - Ajoyib optimizatsiya!`);
  }

  if (analysis.professionalTone < 70) {
    feedback.push(`👔 Professional ohang: ${analysis.professionalTone}% - Ko'proq professional so'zlar ishlating`);
  } else {
    feedback.push(`✅ Professional ohang: ${analysis.professionalTone}% - Yaxshi professional uslub`);
  }

  if (analysis.clarity < 70) {
    feedback.push(`📝 Aniqlik: ${analysis.clarity}% - Matnni sodda va tushunarli qiling`);
  } else {
    feedback.push(`✅ Aniqlik: ${analysis.clarity}% - Matn aniq va tushunarli`);
  }

  if (analysis.relevance < 60) {
    feedback.push(`🎯 Muvofiqlik: ${analysis.relevance}% - Kontekstga mos ma'lumotlar qo'shing`);
  }

  return feedback;
};

// Takliflar yaratish
const generateSuggestions = (analysis: any, criteria: ValidationCriteria): string[] => {
  const suggestions: string[] = [];

  if (analysis.keywordOptimization < 70) {
    suggestions.push('Ish elonidagi kalit so\'zlarni tabiiy ravishda matnda ishlating');
    suggestions.push('Texnologiya nomlarini va ko\'nikmalarni aniq ko\'rsating');
  }

  if (analysis.professionalTone < 70) {
    suggestions.push('Professional terminologiya va so\'zlardan foydalaning');
    suggestions.push('Rasmiy uslubda yozing, shaxsiy his-tuyg\'ularni kamaytiring');
  }

  if (analysis.clarity < 70) {
    suggestions.push('Qisqa va aniq jumlalar tuzing');
    suggestions.push('Bullet pointlar yoki ro\'yxatlar ishlating');
    suggestions.push('Har bir jumlada bitta asosiy g\'oyani ifodalang');
  }

  if (analysis.length < 50) {
    suggestions.push('Matnni kengaytiring va batafsil ma\'lumot qo\'shing');
    suggestions.push('Konkret misollar va natijalar ko\'rsating');
  }

  if (analysis.structure < 70) {
    suggestions.push('Matnni mantiqiy tartibda tashkil eting');
    suggestions.push('Raqamlar va ko\'rsatkichlar qo\'shing');
  }

  return suggestions;
};

// Kuchli tomonlarni aniqlash
const identifyStrengths = (analysis: any): string[] => {
  const strengths: string[] = [];

  if (analysis.keywordOptimization >= 80) {
    strengths.push('Kalit so\'zlar yaxshi optimizatsiya qilingan');
  }

  if (analysis.professionalTone >= 80) {
    strengths.push('Professional uslub va ohang');
  }

  if (analysis.clarity >= 80) {
    strengths.push('Aniq va tushunarli yozuv');
  }

  if (analysis.relevance >= 80) {
    strengths.push('Kontekstga mos va tegishli ma\'lumotlar');
  }

  if (analysis.grammar >= 85) {
    strengths.push('Yaxshi grammatika va imlo');
  }

  if (analysis.structure >= 80) {
    strengths.push('Yaxshi tashkil etilgan struktura');
  }

  return strengths;
};

// Yaxshilanishi kerak bo'lgan joylarni aniqlash
const identifyImprovements = (analysis: any): string[] => {
  const improvements: string[] = [];

  if (analysis.keywordOptimization < 70) {
    improvements.push('Kalit so\'zlar optimizatsiyasini yaxshilang');
  }

  if (analysis.professionalTone < 70) {
    improvements.push('Professional ohangni kuchaytiring');
  }

  if (analysis.clarity < 70) {
    improvements.push('Matn aniqligini oshiring');
  }

  if (analysis.relevance < 70) {
    improvements.push('Kontekstga mos ma\'lumotlar qo\'shing');
  }

  if (analysis.grammar < 75) {
    improvements.push('Grammatika va imloni tekshiring');
  }

  if (analysis.structure < 70) {
    improvements.push('Matn strukturasini yaxshilang');
  }

  return improvements;
};

// Real-time validation
export const validateContentRealTime = (
  content: string,
  criteria: ValidationCriteria
): { score: number; quickFeedback: string } => {
  if (!content.trim()) {
    return { score: 0, quickFeedback: 'Matn kiriting...' };
  }

  const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
  const hasKeywords = criteria.jobKeywords?.some(keyword => 
    content.toLowerCase().includes(keyword.toLowerCase())
  ) || false;

  let score = 50;
  let feedback = '';

  if (wordCount < 10) {
    feedback = 'Juda qisqa - ko\'proq ma\'lumot qo\'shing';
    score = 30;
  } else if (wordCount < 30) {
    feedback = 'Yaxshi boshlanish - davom eting';
    score = 60;
  } else if (wordCount >= 30) {
    feedback = 'Yaxshi uzunlik';
    score = 75;
  }

  if (hasKeywords) {
    score += 15;
    feedback += ' ✓ Kalit so\'zlar topildi';
  }

  return { score: Math.min(100, score), quickFeedback: feedback };
};