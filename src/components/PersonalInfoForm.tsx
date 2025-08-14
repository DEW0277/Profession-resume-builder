import { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Languages,
  RefreshCw,
  Brain,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { PersonalInfo } from '../types/resume';
import { detectLanguage, supportedLanguages } from '../utils/languageDetector';
import { translateProfessionalText } from '../utils/translationService';
import { smartTranslate } from '../utils/enhancedTranslationService';
import { generateAICoverLetter } from '../utils/chatgptService';
import ContentEditor from './ContentEditor';

interface PersonalInfoFormProps {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
  targetLanguage?: string;
  jobKeywords?: string[];
  isTranslating?: boolean;
  translationProgress?: number;
  useAI?: boolean;
}

export default function PersonalInfoForm({
  data,
  onChange,
  targetLanguage,
  jobKeywords = [],
  isTranslating = false,
  translationProgress = 0,
  useAI = false,
}: PersonalInfoFormProps) {
  const [detectedLanguage, setDetectedLanguage] = useState<string>('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  const handleChange = (field: keyof PersonalInfo, value: string) => {
    onChange({ ...data, [field]: value });

    // Til aniqlash
    if (field === 'summary' && value.trim()) {
      const detected = detectLanguage(value);
      setDetectedLanguage(detected);
    }
  };

  const handleAutoTranslate = async () => {
    if (!targetLanguage || !data.summary.trim()) {
      alert(
        "Tarjima qilish uchun professional xulosa kiritilgan bo'lishi kerak"
      );
      return;
    }

    try {
      let translatedSummary: string;

      if (useAI) {
        // AI-enhanced translation
        const result = await smartTranslate(data.summary, {
          useAI: true,
          preserveFormatting: true,
          context: 'resume',
          targetLanguage,
          sourceLanguage: detectedLanguage,
        });
        translatedSummary = result.translatedText;
      } else {
        // Legacy translation
        translatedSummary = await translateProfessionalText(
          data.summary,
          'summary',
          targetLanguage
        );
      }

      onChange({ ...data, summary: translatedSummary });

      // Muvaffaqiyat xabari
      alert('Professional xulosa muvaffaqiyatli tarjima qilindi!');
    } catch (error) {
      console.error('Translation failed:', error);
      alert('Tarjima qilishda xatolik yuz berdi');
    }
  };

  const generateAISummary = async () => {
    if (!jobKeywords.length) {
      alert('Ish eloni tahlil qilinmagan. Avval ish elonini tahlil qiling.');
      return;
    }

    setIsGeneratingSummary(true);
    try {
      // AI summary generation
      const prompt = {
        resumeData: { personalInfo: data },
        jobPosting: `Required skills: ${jobKeywords.join(', ')}`,
        language: targetLanguage || 'uz',
        style: 'professional' as const,
        focus: 'experience' as const,
      };

      const aiSummary = await generateAICoverLetter(prompt);

      // Extract summary from AI response
      const summaryMatch = aiSummary.match(/summary[:\s]+(.+?)(?:\n|$)/i);
      const summary = summaryMatch
        ? summaryMatch[1]
        : aiSummary.substring(0, 200);

      onChange({ ...data, summary });

      alert('AI tomonidan professional xulosa yaratildi!');
    } catch (error) {
      console.error('AI summary generation failed:', error);
      alert('AI xulosa yaratishda xatolik yuz berdi');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const getLanguageName = (code: string) => {
    const lang = supportedLanguages.find((l) => l.code === code);
    return lang ? lang.nativeName : code.toUpperCase();
  };

  useEffect(() => {
    if (data.summary.trim()) {
      const detected = detectLanguage(data.summary);
      setDetectedLanguage(detected);
    }
  }, [data.summary]);

  return (
    <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
      <div className='flex items-center justify-between mb-6'>
        <h2 className='text-xl font-semibold text-gray-900 flex items-center'>
          <User className='h-5 w-5 mr-2 text-blue-600' />
          Shaxsiy ma'lumotlar
        </h2>

        <div className='flex items-center space-x-2'>
          {/* AI Summary Generation */}
          {useAI && jobKeywords.length > 0 && (
            <button
              onClick={generateAISummary}
              disabled={isGeneratingSummary}
              className='flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white px-3 py-2 rounded-lg text-sm transition-colors duration-200'
            >
              {isGeneratingSummary ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <Brain className='h-4 w-4' />
              )}
              <span>AI Xulosa</span>
            </button>
          )}

          {/* Translation Button */}
          {targetLanguage &&
            detectedLanguage &&
            detectedLanguage !== targetLanguage && (
              <button
                onClick={handleAutoTranslate}
                disabled={isTranslating || !data.summary.trim()}
                className='flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white px-3 py-2 rounded-lg text-sm transition-colors duration-200'
              >
                <RefreshCw
                  className={`h-4 w-4 ${isTranslating ? 'animate-spin' : ''}`}
                />
                <span>{useAI ? 'AI Tarjima' : 'Tarjima'}</span>
              </button>
            )}
        </div>
      </div>

      {/* Translation Progress */}
      {isTranslating && (
        <div className='mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg'>
          <div className='flex items-center justify-between mb-2'>
            <span className='text-sm text-blue-800'>Tarjima qilinmoqda...</span>
            <span className='text-sm font-medium text-blue-600'>
              {translationProgress}%
            </span>
          </div>
          <div className='w-full bg-blue-200 rounded-full h-2'>
            <div
              className='bg-blue-600 h-2 rounded-full transition-all duration-300'
              style={{ width: `${translationProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* AI Features Info */}
      {useAI && (
        <div className='mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg'>
          <div className='flex items-center mb-2'>
            <Sparkles className='h-4 w-4 text-purple-600 mr-2' />
            <h3 className='text-sm font-medium text-purple-800'>
              AI Features Active
            </h3>
          </div>
          <div className='text-sm text-purple-700 space-y-1'>
            <p>• AI-enhanced translation with context awareness</p>
            <p>• Smart summary generation based on job requirements</p>
            <p>• Professional terminology optimization</p>
          </div>
        </div>
      )}

      {/* Language Detection */}
      {detectedLanguage && (
        <div className='mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg'>
          <div className='flex items-center'>
            <Languages className='h-4 w-4 text-gray-600 mr-2' />
            <span className='text-sm text-gray-700'>
              Aniqlangan til:{' '}
              <strong>{getLanguageName(detectedLanguage)}</strong>
              {targetLanguage && targetLanguage !== detectedLanguage && (
                <span className='ml-2 text-green-600'>
                  → {getLanguageName(targetLanguage)}
                </span>
              )}
            </span>
          </div>
        </div>
      )}

      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Basic Information */}
        <div className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              <User className='h-4 w-4 inline mr-1' />
              To'liq ism
            </label>
            <input
              type='text'
              value={data.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder='John Doe'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              <Mail className='h-4 w-4 inline mr-1' />
              Email
            </label>
            <input
              type='email'
              value={data.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder='john.doe@example.com'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              <Phone className='h-4 w-4 inline mr-1' />
              Telefon
            </label>
            <input
              type='tel'
              value={data.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder='+998 90 123 45 67'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              <MapPin className='h-4 w-4 inline mr-1' />
              Manzil
            </label>
            <input
              type='text'
              value={data.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder="Toshkent, O'zbekiston"
            />
          </div>
        </div>

        {/* Professional Summary */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            <FileText className='h-4 w-4 inline mr-1' />
            Professional xulosa
          </label>
          <ContentEditor
            content={data.summary}
            onSave={(value: string) => handleChange('summary', value)}
            placeholder="Professional tajribangiz va ko'nikmalaringiz haqida qisqacha ma'lumot..."
            context='summary'
            jobKeywords={jobKeywords}
            targetLanguage={targetLanguage}
            label='Professional xulosa'
          />

          {/* AI Suggestions */}
          {useAI && jobKeywords.length > 0 && !data.summary.trim() && (
            <div className='mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg'>
              <p className='text-sm text-blue-800 mb-2'>
                💡 Ish eloniga mos keladigan kalit so'zlar:
              </p>
              <div className='flex flex-wrap gap-2'>
                {jobKeywords.slice(0, 6).map((keyword, index) => (
                  <span
                    key={index}
                    className='px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full'
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
