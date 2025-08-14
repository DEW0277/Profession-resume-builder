// Enhanced Translation Service with AI and Google Translate
import { ResumeData } from '../types/resume';
import { googleTranslate, batchTranslate } from './googleTranslateService';
import { callChatGPT } from './chatgptService';
import { translationCache, withCache } from './cacheService';
import { translationRateLimiter, withRateLimit } from './rateLimiter';
import { SecurityValidator } from './securityValidator';
import { logError, handleTranslationError } from './errorHandler';

export interface TranslationOptions {
  useAI: boolean;
  preserveFormatting: boolean;
  context: 'resume' | 'cover-letter' | 'job-posting' | 'general';
  targetLanguage: string;
  sourceLanguage?: string;
}

export interface TranslationResult {
  translatedText: string;
  confidence: number;
  method: 'google' | 'ai' | 'fallback';
  detectedLanguage?: string;
}

// Smart translation with AI enhancement
export const smartTranslate = async (
  text: string,
  options: TranslationOptions
): Promise<TranslationResult> => {
  if (!text || !text.trim()) {
    return {
      translatedText: text,
      confidence: 1,
      method: 'fallback',
    };
  }

  // Security validation
  const securityResult = SecurityValidator.preventXSS(text);
  if (!securityResult.isValid) {
    throw new Error('Potentially dangerous content detected');
  }

  const sanitizedText = securityResult.sanitizedValue!;

  try {
    // Check cache first
    const cacheKey = `smart:${options.sourceLanguage || 'auto'}:${
      options.targetLanguage
    }:${sanitizedText}`;
    const cached = translationCache.get<TranslationResult>(cacheKey);
    if (cached) {
      return cached;
    }

    // Rate limiting
    const rateLimitInfo = translationRateLimiter.getInfo('user');
    if (rateLimitInfo.isLimited) {
      throw new Error(
        `Translation rate limit exceeded. Try again in ${Math.ceil(
          (rateLimitInfo.resetTime - Date.now()) / 1000
        )} seconds.`
      );
    }

    // Try Google Translate first
    const googleResult = await withRateLimit(
      translationRateLimiter,
      'user',
      () =>
        googleTranslate(
          sanitizedText,
          options.targetLanguage,
          options.sourceLanguage
        )
    );

    // If AI enhancement is requested, improve the translation
    if (options.useAI) {
      try {
        const enhancedText = await enhanceTranslationWithAI(
          sanitizedText,
          googleResult.translatedText,
          options
        );

        const result: TranslationResult = {
          translatedText: enhancedText,
          confidence: Math.min(googleResult.confidence || 0.9, 0.95),
          method: 'ai',
          detectedLanguage: googleResult.detectedSourceLanguage,
        };

        // Cache the result
        translationCache.set(cacheKey, result, 600000); // 10 minutes

        return result;
      } catch (aiError) {
        console.warn('AI enhancement failed, using Google Translate:', aiError);
        const result: TranslationResult = {
          translatedText: googleResult.translatedText,
          confidence: googleResult.confidence || 0.9,
          method: 'google',
          detectedLanguage: googleResult.detectedSourceLanguage,
        };

        // Cache the result
        translationCache.set(cacheKey, result, 600000);

        return result;
      }
    }

    const result: TranslationResult = {
      translatedText: googleResult.translatedText,
      confidence: googleResult.confidence || 0.9,
      method: 'google',
      detectedLanguage: googleResult.detectedSourceLanguage,
    };

    // Cache the result
    translationCache.set(cacheKey, result, 600000);

    return result;
  } catch (error) {
    const appError = handleTranslationError(
      error,
      sanitizedText,
      options.targetLanguage
    );
    logError(appError, 'smartTranslate');

    return {
      translatedText: sanitizedText,
      confidence: 0,
      method: 'fallback',
    };
  }
};

// AI enhancement for translations
const enhanceTranslationWithAI = async (
  originalText: string,
  translatedText: string,
  options: TranslationOptions
): Promise<string> => {
  const systemMessage = `You are a professional translator specializing in ${options.context} content. Improve the translation while maintaining the original meaning and professional tone.`;

  const userMessage = `Please enhance this translation for ${options.context}:

Original Text (${options.sourceLanguage || 'auto'}):
${originalText}

Current Translation (${options.targetLanguage}):
${translatedText}

Context: ${options.context}
Target Language: ${options.targetLanguage}

Please provide an improved, professional translation that:
1. Maintains the original meaning
2. Uses appropriate professional terminology
3. Preserves formatting and structure
4. Sounds natural in the target language

Return only the improved translation without explanations.`;

  const messages = [
    { role: 'system', content: systemMessage },
    { role: 'user', content: userMessage },
  ];

  const response = await callChatGPT(messages, 'gpt-3.5-turbo', 0.3, 1000);
  return response.content.trim();
};

// Resume-specific translation with context awareness
export const translateResumeData = async (
  resumeData: ResumeData,
  targetLanguage: string,
  options: Partial<TranslationOptions> = {}
): Promise<ResumeData> => {
  const defaultOptions: TranslationOptions = {
    useAI: true,
    preserveFormatting: true,
    context: 'resume',
    targetLanguage,
    ...options,
  };

  try {
    // Sanitize resume data
    const sanitizedData = SecurityValidator.sanitizeResumeData(resumeData);

    const translatedData: ResumeData = {
      personalInfo: {
        ...sanitizedData.personalInfo,
        summary: (
          await smartTranslate(sanitizedData.personalInfo.summary, {
            ...defaultOptions,
            context: 'resume',
          })
        ).translatedText,
      },
      experiences: await Promise.all(
        sanitizedData.experiences.map(async (exp) => ({
          ...exp,
          position: (
            await smartTranslate(exp.position, {
              ...defaultOptions,
              context: 'resume',
            })
          ).translatedText,
          company: exp.company, // Company names usually not translated
          location: (
            await smartTranslate(exp.location, {
              ...defaultOptions,
              context: 'resume',
            })
          ).translatedText,
          description: (
            await smartTranslate(exp.description, {
              ...defaultOptions,
              context: 'resume',
            })
          ).translatedText,
        }))
      ),
      education: await Promise.all(
        sanitizedData.education.map(async (edu) => ({
          ...edu,
          degree: (
            await smartTranslate(edu.degree, {
              ...defaultOptions,
              context: 'resume',
            })
          ).translatedText,
          institution: edu.institution, // Institution names usually not translated
          location: (
            await smartTranslate(edu.location, {
              ...defaultOptions,
              context: 'resume',
            })
          ).translatedText,
        }))
      ),
      skills: await Promise.all(
        sanitizedData.skills.map(async (skill) => ({
          ...skill,
          name: (
            await smartTranslate(skill.name, {
              ...defaultOptions,
              context: 'resume',
            })
          ).translatedText,
          level: await translateSkillLevel(skill.level, targetLanguage),
        }))
      ),
    };

    return translatedData;
  } catch (error) {
    console.error('Resume translation failed:', error);
    logError(error as Error, 'translateResumeData');
    return resumeData;
  }
};

// Skill level translation
const translateSkillLevel = async (
  level: string,
  targetLanguage: string
): Promise<string> => {
  const skillLevels: Record<string, Record<string, string>> = {
    "Boshlang'ich": {
      en: 'Beginner',
      ru: 'Начальный',
      tr: 'Başlangıç',
      ar: 'مبتدئ',
      de: 'Anfänger',
      fr: 'Débutant',
      es: 'Principiante',
      it: 'Principiante',
    },
    "O'rta": {
      en: 'Intermediate',
      ru: 'Средний',
      tr: 'Orta',
      ar: 'متوسط',
      de: 'Mittel',
      fr: 'Intermédiaire',
      es: 'Intermedio',
      it: 'Intermedio',
    },
    Yuqori: {
      en: 'Advanced',
      ru: 'Продвинутый',
      tr: 'İleri',
      ar: 'متقدم',
      de: 'Fortgeschritten',
      fr: 'Avancé',
      es: 'Avanzado',
      it: 'Avanzato',
    },
    Ekspert: {
      en: 'Expert',
      ru: 'Эксперт',
      tr: 'Uzman',
      ar: 'خبير',
      de: 'Experte',
      fr: 'Expert',
      es: 'Experto',
      it: 'Esperto',
    },
  };

  const levelMap = skillLevels[level];
  if (levelMap && levelMap[targetLanguage]) {
    return levelMap[targetLanguage];
  }

  // Fallback to Google Translate
  try {
    const result = await googleTranslate(level, targetLanguage);
    return result.translatedText;
  } catch (error) {
    return level; // Return original if translation fails
  }
};

// Batch translation for multiple resume sections
export const batchTranslateResumeSections = async (
  sections: { [key: string]: string },
  targetLanguage: string,
  options: Partial<TranslationOptions> = {}
): Promise<{ [key: string]: string }> => {
  const defaultOptions: TranslationOptions = {
    useAI: false, // Disable AI for batch processing to save costs
    preserveFormatting: true,
    context: 'resume',
    targetLanguage,
    ...options,
  };

  const texts = Object.values(sections);
  const results = await batchTranslate(texts, targetLanguage);

  const translatedSections: { [key: string]: string } = {};
  const keys = Object.keys(sections);

  keys.forEach((key, index) => {
    translatedSections[key] = results[index]?.translatedText || sections[key];
  });

  return translatedSections;
};
