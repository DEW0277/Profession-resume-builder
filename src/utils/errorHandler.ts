// Error handling and fallback mechanisms
export interface ErrorInfo {
  type: 'api' | 'network' | 'validation' | 'translation' | 'ai' | 'unknown';
  message: string;
  code?: string;
  details?: any;
  timestamp: Date;
}

export class AppError extends Error {
  public type: string;
  public code?: string;
  public details?: any;
  public timestamp: Date;

  constructor(type: string, message: string, code?: string, details?: any) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.code = code;
    this.details = details;
    this.timestamp = new Date();
  }
}

// Error logging
export const logError = (error: Error | AppError, context?: string) => {
  const errorInfo: ErrorInfo = {
    type: error instanceof AppError ? (error.type as any) : 'unknown',
    message: error.message,
    code: error instanceof AppError ? error.code : undefined,
    details: error instanceof AppError ? error.details : undefined,
    timestamp: new Date(),
  };

  console.error(`[${context || 'App'}] Error:`, errorInfo);

  // Send to error tracking service if available
  if (typeof Sentry !== 'undefined') {
    Sentry.captureException(error, {
      extra: { context, errorInfo },
    });
  }

  return errorInfo;
};

// API error handling
export const handleAPIError = (
  response: Response,
  context: string
): AppError => {
  const errorType = response.status >= 500 ? 'api' : 'network';
  const errorCode = response.status.toString();

  return new AppError(
    errorType,
    `API request failed: ${response.status} ${response.statusText}`,
    errorCode,
    { url: response.url, context }
  );
};

// Translation error handling
export const handleTranslationError = (
  error: any,
  sourceText: string,
  targetLang: string
): AppError => {
  return new AppError(
    'translation',
    `Translation failed for ${targetLang}: ${error.message}`,
    error.code,
    { sourceText, targetLang, originalError: error }
  );
};

// AI service error handling
export const handleAIError = (
  error: any,
  service: string,
  prompt?: string
): AppError => {
  return new AppError(
    'ai',
    `${service} service failed: ${error.message}`,
    error.code,
    { service, prompt, originalError: error }
  );
};

// Validation error handling
export const handleValidationError = (
  field: string,
  value: any,
  rule: string
): AppError => {
  return new AppError(
    'validation',
    `Validation failed for ${field}: ${rule}`,
    'VALIDATION_ERROR',
    { field, value, rule }
  );
};

// Fallback mechanisms
export const fallbackTranslation = (
  text: string,
  targetLang: string
): string => {
  // Simple fallback translation using basic word mapping
  const fallbackMap: Record<string, Record<string, string>> = {
    en: {
      ish: 'work',
      dasturchi: 'developer',
      muhandis: 'engineer',
      menejer: 'manager',
      tajriba: 'experience',
      malaka: 'skills',
      kompaniya: 'company',
      maosh: 'salary',
    },
    ru: {
      ish: 'работа',
      dasturchi: 'разработчик',
      muhandis: 'инженер',
      menejer: 'менеджер',
      tajriba: 'опыт',
      malaka: 'навыки',
      kompaniya: 'компания',
      maosh: 'зарплата',
    },
  };

  const langMap = fallbackMap[targetLang];
  if (!langMap) return text;

  let translatedText = text;
  Object.entries(langMap).forEach(([uz, translated]) => {
    const regex = new RegExp(uz, 'gi');
    translatedText = translatedText.replace(regex, translated);
  });

  return translatedText;
};

export const fallbackJobAnalysis = (jobPosting: string): any => {
  // Simple keyword extraction as fallback
  const keywords =
    jobPosting
      .toLowerCase()
      .match(/\b\w{3,}\b/g)
      ?.filter(
        (word) =>
          ![
            'the',
            'and',
            'for',
            'with',
            'are',
            'you',
            'will',
            'have',
            'been',
            'this',
            'that',
            'they',
            'have',
            'from',
            'their',
            'said',
            'each',
            'which',
            'she',
            'do',
            'how',
            'her',
            'if',
            'will',
            'up',
            'other',
            'about',
            'out',
            'many',
            'then',
            'them',
            'these',
            'so',
            'some',
            'her',
            'would',
            'make',
            'like',
            'into',
            'him',
            'time',
            'two',
            'more',
            'go',
            'no',
            'way',
            'could',
            'my',
            'than',
            'first',
            'been',
            'call',
            'who',
            'its',
            'now',
            'find',
            'long',
            'down',
            'day',
            'did',
            'get',
            'come',
            'made',
            'may',
            'part',
          ].includes(word)
      )
      .slice(0, 10) || [];

  return {
    keywords,
    requirements: keywords.slice(0, 5),
    competitiveness: {
      score: 70,
      analysis: ['Basic keyword matching completed'],
    },
    suggestions: [
      'Consider adding more specific skills',
      'Include relevant experience',
    ],
  };
};

// Retry mechanism
export const retryOperation = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      if (attempt === maxRetries) {
        throw lastError;
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, delay * attempt));
    }
  }

  throw lastError!;
};

// User-friendly error messages
export const getUserFriendlyMessage = (error: AppError): string => {
  switch (error.type) {
    case 'api':
      return "Server bilan bog'lanishda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.";
    case 'network':
      return "Internet aloqasini tekshiring va qayta urinib ko'ring.";
    case 'translation':
      return 'Tarjima qilishda xatolik yuz berdi. Asl matn ishlatiladi.';
    case 'ai':
      return 'AI xizmati vaqtincha mavjud emas. Oddiy rejim ishlatiladi.';
    case 'validation':
      return "Ma'lumotlar noto'g'ri kiritilgan. Iltimos, tekshiring.";
    default:
      return 'Kutilmagan xatolik yuz berdi. Iltimos, sahifani yangilang.';
  }
};

// Error recovery suggestions
export const getRecoverySuggestions = (error: AppError): string[] => {
  switch (error.type) {
    case 'api':
      return [
        'Internet aloqasini tekshiring',
        "Bir necha daqiqadan keyin qayta urinib ko'ring",
        "Brauzer cache'ini tozalang",
      ];
    case 'translation':
      return [
        'Boshqa til tanlang',
        'Matnni qayta yozing',
        "Oddiy rejimga o'ting",
      ];
    case 'ai':
      return [
        "AI xizmatini o'chirib, oddiy rejimga o'ting",
        "Keyinroq qayta urinib ko'ring",
        'API kalitini tekshiring',
      ];
    default:
      return [
        'Sahifani yangilang',
        "Brauzer cache'ini tozalang",
        "Boshqa brauzer ishlatib ko'ring",
      ];
  }
};
