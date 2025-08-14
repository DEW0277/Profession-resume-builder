import React, { useState } from 'react';
import {
  FileText,
  Copy,
  Download,
  Sparkles,
  Globe,
  Briefcase,
  Languages,
  Brain,
  Loader2,
  Zap,
} from 'lucide-react';
import { ResumeData } from '../types/resume';
import {
  generateCoverLetter,
  generateUpworkProposal,
  generateKworkDescription,
} from '../utils/coverLetterGenerator';
import { generateAICoverLetter } from '../utils/chatgptService';
import { detectLanguage, supportedLanguages } from '../utils/languageDetector';

interface CoverLetterFormProps {
  resumeData: ResumeData;
  jobPosting?: string;
  useAI?: boolean;
  aiAnalysisResult?: any;
}

export default function CoverLetterForm({
  resumeData,
  jobPosting,
  useAI = false,
  aiAnalysisResult,
}: CoverLetterFormProps) {
  const [coverLetter, setCoverLetter] = useState('');
  const [upworkProposal, setUpworkProposal] = useState('');
  const [kworkDescription, setKworkDescription] = useState('');
  const [customJobPosting, setCustomJobPosting] = useState(jobPosting || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'cover' | 'upwork' | 'kwork'>(
    'cover'
  );
  const [detectedLanguage, setDetectedLanguage] = useState<string>('');
  const [generationMethod, setGenerationMethod] = useState<'ai' | 'template'>(
    'ai'
  );

  const handleGenerate = async (type: 'cover' | 'upwork' | 'kwork') => {
    if (!customJobPosting.trim() || customJobPosting.trim().length < 30) {
      alert('Iltimos, kamida 30 ta belgidan iborat ish eloni matnini kiriting');
      return;
    }

    setIsGenerating(true);
    try {
      // Tilni aniqlash
      const detected = detectLanguage(customJobPosting);
      setDetectedLanguage(detected);

      if (useAI && generationMethod === 'ai') {
        // AI-powered generation
        await handleAIGeneration(type, detected);
      } else {
        // Template-based generation
        await handleTemplateGeneration(type);
      }
    } catch (error) {
      console.error('Generation failed:', error);
      alert("Yaratishda xatolik yuz berdi. Qaytadan urinib ko'ring.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAIGeneration = async (
    type: 'cover' | 'upwork' | 'kwork',
    language: string
  ) => {
    const prompt = {
      resumeData,
      jobPosting: customJobPosting,
      language,
      style: type === 'cover' ? 'professional' : 'creative',
      focus: type === 'upwork' ? 'experience' : 'skills',
    };

    const aiContent = await generateAICoverLetter(prompt);

    switch (type) {
      case 'cover':
        setCoverLetter(aiContent);
        break;
      case 'upwork':
        setUpworkProposal(aiContent);
        break;
      case 'kwork':
        setKworkDescription(aiContent);
        break;
    }
  };

  const handleTemplateGeneration = async (
    type: 'cover' | 'upwork' | 'kwork'
  ) => {
    switch (type) {
      case 'cover':
        const cover = await generateCoverLetter(resumeData, customJobPosting);
        setCoverLetter(cover);
        break;
      case 'upwork':
        const proposal = await generateUpworkProposal(
          resumeData,
          customJobPosting
        );
        setUpworkProposal(proposal);
        break;
      case 'kwork':
        const kwork = await generateKworkDescription(
          resumeData,
          customJobPosting
        );
        setKworkDescription(kwork);
        break;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Matn nusxalandi!');
  };

  const downloadAsText = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLanguageName = (code: string) => {
    const lang = supportedLanguages.find((l) => l.code === code);
    return lang ? lang.nativeName : code.toUpperCase();
  };

  const tabs = [
    {
      id: 'cover',
      name: 'Cover Letter',
      icon: FileText,
      content: coverLetter,
      filename: 'cover-letter.txt',
    },
    {
      id: 'upwork',
      name: 'Upwork Proposal',
      icon: Briefcase,
      content: upworkProposal,
      filename: 'upwork-proposal.txt',
    },
    {
      id: 'kwork',
      name: 'Kwork Description',
      icon: Globe,
      content: kworkDescription,
      filename: 'kwork-description.txt',
    },
  ];

  return (
    <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
      <div className='flex items-center justify-between mb-6'>
        <h2 className='text-xl font-semibold text-gray-900 flex items-center'>
          <FileText className='h-5 w-5 mr-2 text-blue-600' />
          Cover Letter & Proposals
        </h2>

        {/* AI Features Toggle */}
        {useAI && (
          <div className='flex items-center space-x-4'>
            <div className='flex items-center space-x-2'>
              <label className='flex items-center cursor-pointer'>
                <input
                  type='radio'
                  name='generationMethod'
                  value='ai'
                  checked={generationMethod === 'ai'}
                  onChange={(e) =>
                    setGenerationMethod(e.target.value as 'ai' | 'template')
                  }
                  className='sr-only'
                />
                <div
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    generationMethod === 'ai'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  <Brain className='h-4 w-4 inline mr-1' />
                  AI
                </div>
              </label>
              <label className='flex items-center cursor-pointer'>
                <input
                  type='radio'
                  name='generationMethod'
                  value='template'
                  checked={generationMethod === 'template'}
                  onChange={(e) =>
                    setGenerationMethod(e.target.value as 'ai' | 'template')
                  }
                  className='sr-only'
                />
                <div
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    generationMethod === 'template'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  <Sparkles className='h-4 w-4 inline mr-1' />
                  Template
                </div>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* AI Analysis Integration */}
      {useAI && aiAnalysisResult && (
        <div className='mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg'>
          <div className='flex items-center mb-2'>
            <Brain className='h-4 w-4 text-purple-600 mr-2' />
            <h3 className='text-sm font-medium text-purple-800'>
              AI Analysis Integration
            </h3>
          </div>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4 text-sm'>
            <div>
              <span className='text-purple-600 font-medium'>Match Score:</span>
              <span className='ml-1'>
                {aiAnalysisResult.competitiveness?.score || 0}%
              </span>
            </div>
            <div>
              <span className='text-purple-600 font-medium'>Key Skills:</span>
              <span className='ml-1'>
                {aiAnalysisResult.keywords?.length || 0}
              </span>
            </div>
            <div>
              <span className='text-purple-600 font-medium'>Requirements:</span>
              <span className='ml-1'>
                {aiAnalysisResult.requirements?.length || 0}
              </span>
            </div>
            {aiAnalysisResult.salary?.min && (
              <div>
                <span className='text-purple-600 font-medium'>Salary:</span>
                <span className='ml-1'>
                  ${aiAnalysisResult.salary.min.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Job Posting Input */}
      <div className='mb-6'>
        <label className='block text-sm font-medium text-gray-700 mb-2'>
          Ish eloni matni
        </label>
        <textarea
          value={customJobPosting}
          onChange={(e) => setCustomJobPosting(e.target.value)}
          className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
          rows={4}
          placeholder='Ish eloni matnini bu yerga joylashtiring...'
        />
        {detectedLanguage && (
          <div className='mt-2 flex items-center text-sm text-gray-600'>
            <Languages className='h-4 w-4 mr-1' />
            <span>Aniqlangan til: {getLanguageName(detectedLanguage)}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className='mb-6'>
        <div className='border-b border-gray-200'>
          <nav className='-mb-px flex space-x-8'>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id as 'cover' | 'upwork' | 'kwork')
                }
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className='h-4 w-4 mr-2' />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content Area */}
      <div className='space-y-4'>
        {/* Generate Button */}
        <div className='flex justify-between items-center'>
          <button
            onClick={() => handleGenerate(activeTab)}
            disabled={isGenerating || !customJobPosting.trim()}
            className='flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-6 py-3 rounded-lg transition-colors duration-200'
          >
            {isGenerating ? (
              <Loader2 className='h-4 w-4 animate-spin' />
            ) : (
              <Zap className='h-4 w-4' />
            )}
            <span>
              {isGenerating
                ? 'Yaratilmoqda...'
                : `${generationMethod === 'ai' ? 'AI ' : ''}${
                    tabs.find((t) => t.id === activeTab)?.name
                  } yaratish`}
            </span>
          </button>

          {/* Action Buttons */}
          {tabs.find((t) => t.id === activeTab)?.content && (
            <div className='flex space-x-2'>
              <button
                onClick={() =>
                  copyToClipboard(
                    tabs.find((t) => t.id === activeTab)?.content || ''
                  )
                }
                className='flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200'
              >
                <Copy className='h-4 w-4' />
                <span>Nusxalash</span>
              </button>
              <button
                onClick={() =>
                  downloadAsText(
                    tabs.find((t) => t.id === activeTab)?.content || '',
                    tabs.find((t) => t.id === activeTab)?.filename ||
                      'document.txt'
                  )
                }
                className='flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200'
              >
                <Download className='h-4 w-4' />
                <span>Yuklab olish</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Display */}
        {tabs.find((t) => t.id === activeTab)?.content && (
          <div className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
            <div className='flex items-center justify-between mb-3'>
              <h3 className='text-lg font-medium text-gray-900'>
                {tabs.find((t) => t.id === activeTab)?.name}
              </h3>
              {generationMethod === 'ai' && (
                <span className='px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full flex items-center'>
                  <Brain className='h-3 w-3 mr-1' />
                  AI Generated
                </span>
              )}
            </div>
            <div className='bg-white border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto'>
              <pre className='whitespace-pre-wrap text-sm text-gray-700 font-sans'>
                {tabs.find((t) => t.id === activeTab)?.content}
              </pre>
            </div>
          </div>
        )}

        {/* AI Tips */}
        {useAI && generationMethod === 'ai' && (
          <div className='p-4 bg-blue-50 border border-blue-200 rounded-lg'>
            <div className='flex items-center mb-2'>
              <Brain className='h-4 w-4 text-blue-600 mr-2' />
              <h4 className='text-sm font-medium text-blue-800'>
                AI Generation Tips
              </h4>
            </div>
            <ul className='text-sm text-blue-700 space-y-1'>
              <li>
                • AI analyzes job requirements and matches them with your
                experience
              </li>
              <li>• Content is optimized for ATS systems and human readers</li>
              <li>• Professional tone and industry-specific terminology</li>
              <li>• Customized for each platform (Upwork, Kwork, etc.)</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
