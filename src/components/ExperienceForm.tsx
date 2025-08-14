import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Trash2,
  Calendar,
  MapPin,
  Languages,
  RefreshCw,
} from 'lucide-react';
import { Experience } from '../types/resume';
import { detectLanguage, supportedLanguages } from '../utils/languageDetector';
import { translateProfessionalText } from '../utils/translationService';
import ContentEditor from './ContentEditor';

interface ExperienceFormProps {
  experiences: Experience[];
  onChange: (experiences: Experience[]) => void;
  targetLanguage?: string;
  jobKeywords?: string[];
}

export default function ExperienceForm({
  experiences,
  onChange,
  targetLanguage,
  jobKeywords = [],
}: ExperienceFormProps) {
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  const addExperience = () => {
    const newExperience: Experience = {
      id: Date.now().toString(),
      position: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    };
    onChange([...experiences, newExperience]);
  };

  const updateExperience = (
    id: string,
    field: keyof Experience,
    value: string | boolean
  ) => {
    onChange(
      experiences.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    );
  };

  const removeExperience = (id: string) => {
    onChange(experiences.filter((exp) => exp.id !== id));
  };

  const handleAutoTranslate = async (experienceId: string) => {
    if (!targetLanguage) return;

    const experience = experiences.find((exp) => exp.id === experienceId);
    if (!experience || !experience.position.trim()) {
      alert("Tarjima qilish uchun kamida lavozim kiritilgan bo'lishi kerak");
      return;
    }

    setTranslatingId(experienceId);
    try {
      // Har bir maydonni alohida tarjima qilish
      const translatedPosition = await translateProfessionalText(
        experience.position,
        'experience',
        targetLanguage
      );

      const translatedDescription = await translateProfessionalText(
        experience.description,
        'experience',
        targetLanguage
      );

      const translatedLocation = await translateProfessionalText(
        experience.location,
        'experience',
        targetLanguage
      );

      // Yangilangan ma'lumotlarni saqlash
      onChange(
        experiences.map((exp) =>
          exp.id === experienceId
            ? {
                ...exp,
                position: translatedPosition,
                description: translatedDescription,
                location: translatedLocation,
              }
            : exp
        )
      );

      // Muvaffaqiyat xabari
      alert('Tarjima muvaffaqiyatli bajarildi!');
    } catch (error) {
      console.error('Translation failed:', error);
      alert('Tarjima qilishda xatolik yuz berdi');
    } finally {
      setTranslatingId(null);
    }
  };

  const getLanguageName = (code: string) => {
    const lang = supportedLanguages.find((l) => l.code === code);
    return lang ? lang.nativeName : code.toUpperCase();
  };

  const getExperienceLanguage = (experience: Experience): string => {
    const textSample =
      `${experience.position} ${experience.description}`.trim();
    return textSample ? detectLanguage(textSample) : '';
  };

  return (
    <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
      <div className='flex items-center justify-between mb-6'>
        <h2 className='text-xl font-semibold text-gray-900 flex items-center'>
          <Briefcase className='h-5 w-5 mr-2 text-blue-600' />
          Ish tajribasi
        </h2>
        <button
          onClick={addExperience}
          className='flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200'
        >
          <Plus className='h-4 w-4' />
          <span>Qo'shish</span>
        </button>
      </div>

      <div className='space-y-6'>
        {experiences.map((experience, index) => {
          const detectedLang = getExperienceLanguage(experience);
          const needsTranslation =
            targetLanguage && detectedLang && detectedLang !== targetLanguage;

          return (
            <div
              key={experience.id}
              className='border border-gray-200 rounded-lg p-4'
            >
              <div className='flex items-center justify-between mb-4'>
                <div className='flex items-center space-x-3'>
                  <h3 className='text-lg font-medium text-gray-900'>
                    Ish tajribasi #{index + 1}
                  </h3>
                  {detectedLang && (
                    <span className='inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800'>
                      <Languages className='h-3 w-3 mr-1' />
                      {getLanguageName(detectedLang)}
                    </span>
                  )}
                </div>

                <div className='flex items-center space-x-2'>
                  {needsTranslation && (
                    <button
                      onClick={() => handleAutoTranslate(experience.id)}
                      disabled={translatingId === experience.id}
                      className='flex items-center space-x-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white px-3 py-1 rounded text-sm transition-colors duration-200'
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${
                          translatingId === experience.id ? 'animate-spin' : ''
                        }`}
                      />
                      <span>
                        {translatingId === experience.id
                          ? 'Tarjima...'
                          : 'Tarjima'}
                      </span>
                    </button>
                  )}
                  <button
                    onClick={() => removeExperience(experience.id)}
                    className='text-red-600 hover:text-red-700 p-1'
                  >
                    <Trash2 className='h-4 w-4' />
                  </button>
                </div>
              </div>

              {needsTranslation && (
                <div className='mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg'>
                  <p className='text-sm text-orange-800'>
                    Bu tajriba {getLanguageName(detectedLang)} tilida yozilgan.
                    {getLanguageName(targetLanguage)} tiliga tarjima qilish
                    uchun "Tarjima" tugmasini bosing.
                  </p>
                </div>
              )}

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label
                    htmlFor={`position-${experience.id}`}
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    Lavozim *
                  </label>
                  <input
                    id={`position-${experience.id}`}
                    type='text'
                    value={experience.position}
                    onChange={(e) =>
                      updateExperience(
                        experience.id,
                        'position',
                        e.target.value
                      )
                    }
                    className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    placeholder='Frontend Developer'
                    aria-required='true'
                    aria-describedby={`position-desc-${experience.id}`}
                  />
                  <span
                    id={`position-desc-${experience.id}`}
                    className='sr-only'
                  >
                    Lavozim majburiy maydon
                  </span>
                </div>

                <div>
                  <label
                    htmlFor={`company-${experience.id}`}
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    Kompaniya *
                  </label>
                  <input
                    id={`company-${experience.id}`}
                    type='text'
                    value={experience.company}
                    onChange={(e) =>
                      updateExperience(experience.id, 'company', e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    placeholder='IT Kompaniya'
                    aria-required='true'
                    aria-describedby={`company-desc-${experience.id}`}
                  />
                  <span
                    id={`company-desc-${experience.id}`}
                    className='sr-only'
                  >
                    Kompaniya majburiy maydon
                  </span>
                </div>

                <div>
                  <label
                    htmlFor={`location-${experience.id}`}
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    Joylashgan o'rni
                  </label>
                  <div className='relative'>
                    <MapPin
                      className='absolute left-3 top-3 h-4 w-4 text-gray-400'
                      aria-hidden='true'
                    />
                    <input
                      id={`location-${experience.id}`}
                      type='text'
                      value={experience.location}
                      onChange={(e) =>
                        updateExperience(
                          experience.id,
                          'location',
                          e.target.value
                        )
                      }
                      className='w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                      placeholder="Toshkent, O'zbekiston"
                      aria-describedby={`location-desc-${experience.id}`}
                    />
                    <span
                      id={`location-desc-${experience.id}`}
                      className='sr-only'
                    >
                      Joylashgan o'rni
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`startDate-${experience.id}`}
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    Boshlanish sanasi *
                  </label>
                  <div className='relative'>
                    <Calendar
                      className='absolute left-3 top-3 h-4 w-4 text-gray-400'
                      aria-hidden='true'
                    />
                    <input
                      id={`startDate-${experience.id}`}
                      type='month'
                      value={experience.startDate}
                      onChange={(e) =>
                        updateExperience(
                          experience.id,
                          'startDate',
                          e.target.value
                        )
                      }
                      className='w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                      aria-required='true'
                      aria-describedby={`startDate-desc-${experience.id}`}
                    />
                    <span
                      id={`startDate-desc-${experience.id}`}
                      className='sr-only'
                    >
                      Boshlanish sanasi majburiy maydon
                    </span>
                  </div>
                </div>

                <div className='md:col-span-2'>
                  <div className='flex items-center space-x-3 mb-2'>
                    <input
                      type='checkbox'
                      id={`current-${experience.id}`}
                      checked={experience.current}
                      onChange={(e) =>
                        updateExperience(
                          experience.id,
                          'current',
                          e.target.checked
                        )
                      }
                      className='h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded'
                    />
                    <label
                      htmlFor={`current-${experience.id}`}
                      className='text-sm font-medium text-gray-700'
                    >
                      Hozirda bu yerda ishlayman
                    </label>
                  </div>
                  {!experience.current && (
                    <div className='relative'>
                      <Calendar
                        className='absolute left-3 top-3 h-4 w-4 text-gray-400'
                        aria-hidden='true'
                      />
                      <input
                        id={`endDate-${experience.id}`}
                        type='month'
                        value={experience.endDate}
                        onChange={(e) =>
                          updateExperience(
                            experience.id,
                            'endDate',
                            e.target.value
                          )
                        }
                        className='w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                        placeholder='Tugash sanasi'
                        aria-describedby={`endDate-desc-${experience.id}`}
                      />
                      <span
                        id={`endDate-desc-${experience.id}`}
                        className='sr-only'
                      >
                        Tugash sanasi
                      </span>
                    </div>
                  )}
                </div>

                <div className='md:col-span-2'>
                  <label
                    htmlFor={`description-${experience.id}`}
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    Ish tavsifi
                  </label>
                  <ContentEditor
                    id={`description-${experience.id}`}
                    content={experience.description}
                    onSave={(content) =>
                      updateExperience(experience.id, 'description', content)
                    }
                    placeholder="Ushbu lavozimda bajargan ishlaringizni batafsil yozing...\n\nMasalan:\n🇺🇿 O'zbekcha: React va TypeScript yordamida veb-ilovalar yaratdim...\n🇺🇸 English: Developed web applications using React and TypeScript...\n🇷🇺 Русский: Разрабатывал веб-приложения с использованием React и TypeScript..."
                    context='experience'
                    jobKeywords={jobKeywords}
                    targetLanguage={targetLanguage}
                    label='Ish tavsifi'
                    aria-describedby={`description-desc-${experience.id}`}
                  />
                  <span
                    id={`description-desc-${experience.id}`}
                    className='sr-only'
                  >
                    Ish tavsifi
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {experiences.length === 0 && (
          <div className='text-center py-8 text-gray-500'>
            <Briefcase className='h-12 w-12 mx-auto mb-4 text-gray-300' />
            <p>Hali ish tajribasi qo'shilmagan</p>
            <p className='text-sm'>Yuqoridagi "Qo'shish" tugmasini bosing</p>
          </div>
        )}
      </div>

      {targetLanguage && (
        <div className='mt-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4'>
          <h4 className='font-medium text-purple-800 mb-2 flex items-center'>
            <Languages className='h-4 w-4 mr-2' />
            Ko'p tilli qo'llab-quvvatlash:
          </h4>
          <p className='text-sm text-purple-700'>
            Ish tajribangizni istalgan tilda yozing. Agar kerak bo'lsa,
            avtomatik ravishda
            <span className='font-medium'>
              {' '}
              {getLanguageName(targetLanguage)}{' '}
            </span>
            tiliga tarjima qilinadi.
          </p>
        </div>
      )}
    </div>
  );
}
