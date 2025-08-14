// Google Translate API Service
export interface TranslationResponse {
  translatedText: string;
  detectedSourceLanguage?: string;
  confidence?: number;
}

export interface GoogleTranslateError {
  error: {
    code: number;
    message: string;
    status: string;
  };
}

export const googleTranslate = async (
  text: string,
  targetLang: string,
  sourceLang?: string
): Promise<TranslationResponse> => {
  const API_KEY = import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY;

  if (!API_KEY) {
    throw new Error('Google Translate API key not found');
  }

  const url = `https://translation.googleapis.com/language/translate/v2?key=${API_KEY}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        target: targetLang,
        source: sourceLang || 'auto',
        format: 'text',
      }),
    });

    if (!response.ok) {
      const errorData: GoogleTranslateError = await response.json();
      throw new Error(`Translation failed: ${errorData.error.message}`);
    }

    const data = await response.json();
    return {
      translatedText: data.data.translations[0].translatedText,
      detectedSourceLanguage: data.data.translations[0].detectedSourceLanguage,
      confidence: data.data.translations[0].confidence,
    };
  } catch (error) {
    console.error('Google Translate API error:', error);
    throw error;
  }
};

// Batch translation for multiple texts
export const batchTranslate = async (
  texts: string[],
  targetLang: string,
  sourceLang?: string
): Promise<TranslationResponse[]> => {
  const promises = texts.map((text) =>
    googleTranslate(text, targetLang, sourceLang)
  );

  return Promise.all(promises);
};

// Resume-specific translation with context
export const translateResumeSection = async (
  text: string,
  section: 'summary' | 'experience' | 'education' | 'skills',
  targetLang: string,
  sourceLang?: string
): Promise<string> => {
  try {
    const result = await googleTranslate(text, targetLang, sourceLang);
    return result.translatedText;
  } catch (error) {
    console.error(`Failed to translate ${section}:`, error);
    return text; // Return original text on error
  }
};
