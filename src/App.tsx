import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Header from './components/Header';
import StepIndicator from './components/StepIndicator';
import JobAnalysisForm, {
  JobAnalysisSuggestions,
} from './components/JobAnalysisForm';
import EnhancedJobAnalysis from './components/EnhancedJobAnalysis';
import PersonalInfoForm from './components/PersonalInfoForm';
import ExperienceForm from './components/ExperienceForm';
import EducationForm from './components/EducationForm';
import SkillsForm from './components/SkillsForm';
import CoverLetterForm from './components/CoverLetterForm';
import ResumePreview from './components/ResumePreview';
import PerformanceMonitor from './components/PerformanceMonitor';
import { ResumeData } from './types/resume';
import { generatePDF } from './utils/pdfGenerator';
import { detectLanguage } from './utils/languageDetector';
import { translateResumeData as translateResumeDataLegacy } from './utils/translationService';
import { translateResumeData } from './utils/enhancedTranslationService';
import { generateAICoverLetter } from './utils/chatgptService';
import { useLocalStorageState } from './utils/useLocalStorageState';

const initialData: ResumeData = {
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    summary: '',
  },
  experiences: [],
  education: [],
  skills: [],
};

const steps = [
  'Ish elonini tahlil qilish',
  "Shaxsiy ma'lumotlar",
  'Ish tajribasi',
  "Ta'lim",
  "Ko'nikmalar",
  'Cover Letter',
  "Ko'rib chiqish",
];

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [resumeData, setResumeData] = useLocalStorageState<ResumeData>(
    'resumeData',
    initialData
  );
  // Autosave indikator uchun state
  const [showSaved, setShowSaved] = useState(false);
  const [jobAnalysis, setJobAnalysis] = useState<JobAnalysisSuggestions | null>(
    null
  );
  const [jobPosting, setJobPosting] = useState('');
  const [targetLanguage, setTargetLanguage] = useState<string>('');
  const [translatedResumeData, setTranslatedResumeData] =
    useState<ResumeData>(initialData);
  const [selectedService, setSelectedService] = useState<string>('');

  // AI Features state
  const [useAIFeatures, setUseAIFeatures] = useState<boolean>(true);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translationProgress, setTranslationProgress] = useState<number>(0);

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleExportPDF = async () => {
    // Agar target til mavjud bo'lsa, tarjima qilingan ma'lumotlarni ishlatish
    const dataToExport = targetLanguage ? translatedResumeData : resumeData;
    generatePDF(dataToExport, jobPosting);
  };

  const handleServiceSelect = (serviceType: string) => {
    setSelectedService(serviceType);

    // Xizmat turiga qarab keyingi qadamga o'tish
    switch (serviceType) {
      case 'professional-resume':
        setCurrentStep(2); // Personal Info
        break;
      case 'upwork-proposal':
      case 'kwork-description':
        setCurrentStep(6); // Cover Letter
        break;
      case 'linkedin-optimization':
      case 'interview-preparation':
      case 'portfolio-website':
      case 'salary-negotiation':
      case 'skill-development':
        setCurrentStep(7); // Review
        break;
      default:
        setCurrentStep(2);
    }
  };

  const handleJobAnalysis = async (
    suggestions: JobAnalysisSuggestions,
    originalJobPosting: string
  ) => {
    setJobAnalysis(suggestions);
    setJobPosting(originalJobPosting);

    // AI analysis natijalarini saqlash
    if (aiAnalysisResult) {
      setJobAnalysis((prev) => ({
        ...prev,
        ...aiAnalysisResult,
      }));
    }

    nextStep();
  };

  const handleAIJobAnalysis = async (analysisResult: any) => {
    setAiAnalysisResult(analysisResult);

    // AI analysis natijalarini job analysis ga qo'shish
    const enhancedSuggestions: JobAnalysisSuggestions = {
      suggestedSkills: analysisResult.keywords || [],
      suggestedSummary: analysisResult.optimizedResume?.summary || '',
      atsScore: analysisResult.optimizedResume?.atsScore || 70,
      competitiveAnalysis: analysisResult.competitiveness?.analysis || [],
      salaryRange: analysisResult.salary
        ? {
            min: analysisResult.salary.min,
            max: analysisResult.salary.max,
            currency: analysisResult.salary.currency,
          }
        : undefined,
      interviewQuestions: analysisResult.interviewQuestions || [],
    };

    setJobAnalysis(enhancedSuggestions);
  };

  const updatePersonalInfo = async (
    personalInfo: ResumeData['personalInfo']
  ) => {
    const updatedData = { ...resumeData, personalInfo };
    setResumeData(updatedData);

    // Agar target til tanlangan bo'lsa, tarjima qilish
    if (targetLanguage && targetLanguage !== 'uz') {
      setIsTranslating(true);
      setTranslationProgress(25);

      try {
        const translatedData = await translateResumeData(
          updatedData,
          targetLanguage,
          { useAI: useAIFeatures }
        );
        setTranslatedResumeData(translatedData);
        setTranslationProgress(100);
      } catch (error) {
        console.error('Translation failed:', error);
        // Fallback to legacy translation
        const legacyTranslatedData = await translateResumeDataLegacy(
          updatedData,
          targetLanguage
        );
        setTranslatedResumeData(legacyTranslatedData);
      } finally {
        setIsTranslating(false);
        setTranslationProgress(0);
      }
    }
  };

  const updateExperiences = async (experiences: ResumeData['experiences']) => {
    const updatedData = { ...resumeData, experiences };
    setResumeData(updatedData);

    // Agar target til tanlangan bo'lsa, tarjima qilish
    if (targetLanguage && targetLanguage !== 'uz') {
      setIsTranslating(true);
      setTranslationProgress(50);

      try {
        const translatedData = await translateResumeData(
          updatedData,
          targetLanguage,
          { useAI: useAIFeatures }
        );
        setTranslatedResumeData(translatedData);
        setTranslationProgress(100);
      } catch (error) {
        console.error('Translation failed:', error);
        // Fallback to legacy translation
        const legacyTranslatedData = await translateResumeDataLegacy(
          updatedData,
          targetLanguage
        );
        setTranslatedResumeData(legacyTranslatedData);
      } finally {
        setIsTranslating(false);
        setTranslationProgress(0);
      }
    }
  };

  const updateEducation = async (education: ResumeData['education']) => {
    const updatedData = { ...resumeData, education };
    setResumeData(updatedData);

    // Agar target til tanlangan bo'lsa, tarjima qilish
    if (targetLanguage && targetLanguage !== 'uz') {
      setIsTranslating(true);
      setTranslationProgress(75);

      try {
        const translatedData = await translateResumeData(
          updatedData,
          targetLanguage,
          { useAI: useAIFeatures }
        );
        setTranslatedResumeData(translatedData);
        setTranslationProgress(100);
      } catch (error) {
        console.error('Translation failed:', error);
        // Fallback to legacy translation
        const legacyTranslatedData = await translateResumeDataLegacy(
          updatedData,
          targetLanguage
        );
        setTranslatedResumeData(legacyTranslatedData);
      } finally {
        setIsTranslating(false);
        setTranslationProgress(0);
      }
    }
  };

  const updateSkills = async (skills: ResumeData['skills']) => {
    const updatedData = { ...resumeData, skills };
    setResumeData(updatedData);

    // Agar target til tanlangan bo'lsa, tarjima qilish
    if (targetLanguage && targetLanguage !== 'uz') {
      setIsTranslating(true);
      setTranslationProgress(90);

      try {
        const translatedData = await translateResumeData(
          updatedData,
          targetLanguage,
          { useAI: useAIFeatures }
        );
        setTranslatedResumeData(translatedData);
        setTranslationProgress(100);
      } catch (error) {
        console.error('Translation failed:', error);
        // Fallback to legacy translation
        const legacyTranslatedData = await translateResumeDataLegacy(
          updatedData,
          targetLanguage
        );
        setTranslatedResumeData(legacyTranslatedData);
      } finally {
        setIsTranslating(false);
        setTranslationProgress(0);
      }
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return useAIFeatures ? (
          <EnhancedJobAnalysis
            jobPosting={jobPosting}
            resumeData={resumeData}
            onAnalysisComplete={handleAIJobAnalysis}
            language={targetLanguage || 'uz'}
          />
        ) : (
          <JobAnalysisForm
            onAnalysisComplete={handleJobAnalysis}
            currentData={resumeData}
            onServiceSelect={handleServiceSelect}
          />
        );
      case 2:
        return (
          <PersonalInfoForm
            data={resumeData.personalInfo}
            onChange={updatePersonalInfo}
            targetLanguage={targetLanguage}
            jobKeywords={jobAnalysis?.suggestedSkills || []}
            isTranslating={isTranslating}
            translationProgress={translationProgress}
            useAI={useAIFeatures}
          />
        );
      case 3:
        return (
          <ExperienceForm
            experiences={resumeData.experiences}
            onChange={updateExperiences}
            targetLanguage={targetLanguage}
            jobKeywords={jobAnalysis?.suggestedSkills || []}
            isTranslating={isTranslating}
            translationProgress={translationProgress}
            useAI={useAIFeatures}
          />
        );
      case 4:
        return (
          <EducationForm
            education={resumeData.education}
            onChange={updateEducation}
            targetLanguage={targetLanguage}
            isTranslating={isTranslating}
            translationProgress={translationProgress}
            useAI={useAIFeatures}
          />
        );
      case 5:
        return (
          <SkillsForm
            skills={resumeData.skills}
            onChange={updateSkills}
            targetLanguage={targetLanguage}
            isTranslating={isTranslating}
            translationProgress={translationProgress}
            useAI={useAIFeatures}
          />
        );
      case 6:
        return (
          <CoverLetterForm
            resumeData={targetLanguage ? translatedResumeData : resumeData}
            jobPosting={jobPosting}
            useAI={useAIFeatures}
            aiAnalysisResult={aiAnalysisResult}
          />
        );
      case 7:
        return (
          <ResumePreview
            data={targetLanguage ? translatedResumeData : resumeData}
            jobPosting={jobPosting}
            aiAnalysisResult={aiAnalysisResult}
          />
        );
      default:
        return null;
    }
  };

  // Autosave indikatorini ko'rsatish uchun effect
  useEffect(() => {
    if (resumeData) {
      setShowSaved(true);
      const timeout = setTimeout(() => setShowSaved(false), 2000);
      return () => clearTimeout(timeout);
    }
  }, [resumeData]);

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50'>
      <Header onExportPDF={handleExportPDF} />

      {/* AI Features Toggle */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4'>
        <div className='flex items-center justify-between bg-white rounded-lg p-4 shadow-sm border mb-4'>
          <div className='flex items-center space-x-3'>
            <label className='flex items-center cursor-pointer'>
              <input
                type='checkbox'
                checked={useAIFeatures}
                onChange={(e) => setUseAIFeatures(e.target.checked)}
                className='sr-only'
              />
              <div
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  useAIFeatures ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    useAIFeatures ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
              <span className='ml-3 text-sm font-medium text-gray-900'>
                AI Features
              </span>
            </label>
          </div>

          <div className='flex items-center space-x-4'>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className='px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
            >
              <option value=''>Til tanlang</option>
              <option value='uz'>O'zbekcha</option>
              <option value='en'>English</option>
              <option value='ru'>Русский</option>
              <option value='tr'>Türkçe</option>
              <option value='ar'>العربية</option>
              <option value='de'>Deutsch</option>
              <option value='fr'>Français</option>
            </select>

            {isTranslating && (
              <div className='flex items-center space-x-2 text-sm text-blue-600'>
                <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600'></div>
                <span>Tarjima qilinmoqda... {translationProgress}%</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Autosave indikator */}
      <div className='fixed top-4 right-4 z-50'>
        {showSaved && (
          <div className='px-4 py-2 bg-green-100 text-green-800 rounded shadow text-sm flex items-center space-x-2'>
            <span>✅ Ma'lumotlar saqlandi</span>
          </div>
        )}
      </div>

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <StepIndicator
          currentStep={currentStep}
          totalSteps={steps.length}
          stepTitles={steps}
        />

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          {/* Form Section */}
          <div className='lg:col-span-2'>
            {renderCurrentStep()}

            {/* Navigation Buttons */}
            <div className='flex justify-between items-center mt-8'>
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-lg transition-colors duration-200
                  ${
                    currentStep === 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }
                `}
              >
                <ChevronLeft className='h-4 w-4' />
                <span>Oldingi</span>
              </button>

              <div className='flex items-center space-x-2 text-sm text-gray-600'>
                <span>{currentStep}</span>
                <span>/</span>
                <span>{steps.length}</span>
              </div>

              <button
                onClick={nextStep}
                disabled={currentStep === steps.length}
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-lg transition-colors duration-200
                  ${
                    currentStep === steps.length
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }
                `}
              >
                <span>Keyingi</span>
                <ChevronRight className='h-4 w-4' />
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className='lg:col-span-1'>
            <div className='bg-white rounded-lg p-6 shadow-sm border sticky top-8'>
              <h3 className='text-lg font-semibold mb-4'>Progress</h3>

              {/* AI Analysis Summary */}
              {aiAnalysisResult && (
                <div className='mb-6 p-4 bg-blue-50 rounded-lg'>
                  <h4 className='font-medium text-blue-900 mb-2'>
                    AI Analysis
                  </h4>
                  <div className='space-y-2 text-sm'>
                    <div className='flex justify-between'>
                      <span>Match Score:</span>
                      <span className='font-medium text-blue-600'>
                        {aiAnalysisResult.competitiveness?.score || 0}%
                      </span>
                    </div>
                    <div className='flex justify-between'>
                      <span>ATS Score:</span>
                      <span className='font-medium text-blue-600'>
                        {aiAnalysisResult.optimizedResume?.atsScore || 0}%
                      </span>
                    </div>
                    {aiAnalysisResult.salary?.min && (
                      <div className='flex justify-between'>
                        <span>Salary Range:</span>
                        <span className='font-medium text-blue-600'>
                          ${aiAnalysisResult.salary.min.toLocaleString()} - $
                          {aiAnalysisResult.salary.max?.toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Translation Status */}
              {targetLanguage && targetLanguage !== 'uz' && (
                <div className='mb-6 p-4 bg-green-50 rounded-lg'>
                  <h4 className='font-medium text-green-900 mb-2'>
                    Translation
                  </h4>
                  <div className='text-sm text-green-700'>
                    <p>Target Language: {targetLanguage}</p>
                    <p>
                      AI Enhancement: {useAIFeatures ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className='space-y-3'>
                <h4 className='font-medium text-gray-900'>Quick Actions</h4>
                <button
                  onClick={handleExportPDF}
                  className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
                >
                  Export PDF
                </button>
                <button
                  onClick={() => setResumeData(initialData)}
                  className='w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors'
                >
                  Reset Resume
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Monitor */}
      <PerformanceMonitor />
    </div>
  );
}

export default App;
