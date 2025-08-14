import React, { useState } from 'react';
import {
  Brain,
  Target,
  TrendingUp,
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  Globe,
  FileText,
} from 'lucide-react';
import {
  analyzeJobWithAI,
  optimizeResumeWithAI,
  generateInterviewQuestions,
} from '../utils/chatgptService';
import { smartTranslate } from '../utils/enhancedTranslationService';
import { ResumeData } from '../types/resume';

interface EnhancedJobAnalysisProps {
  jobPosting: string;
  resumeData: ResumeData;
  onAnalysisComplete: (analysis: any) => void;
  language: string;
}

interface AnalysisResult {
  keywords: string[];
  requirements: string[];
  salary: {
    min?: number;
    max?: number;
    currency: string;
    advice: string[];
  };
  competitiveness: {
    score: number;
    analysis: string[];
  };
  suggestions: string[];
  optimizedResume?: {
    summary: string;
    skillSuggestions: string[];
    experienceEnhancements: string[];
    atsScore: number;
  };
  interviewQuestions?: string[];
}

export default function EnhancedJobAnalysis({
  jobPosting,
  resumeData,
  onAnalysisComplete,
  language,
}: EnhancedJobAnalysisProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null
  );
  const [currentStep, setCurrentStep] = useState<
    'analysis' | 'optimization' | 'interview'
  >('analysis');
  const [error, setError] = useState<string | null>(null);

  const analyzeJob = async () => {
    setIsAnalyzing(true);
    setError(null);

    try {
      // Step 1: Basic job analysis
      const keywordsAnalysis = await analyzeJobWithAI({
        jobPosting,
        analysisType: 'keywords',
        language,
      });

      const requirementsAnalysis = await analyzeJobWithAI({
        jobPosting,
        analysisType: 'requirements',
        language,
      });

      const salaryAnalysis = await analyzeJobWithAI({
        jobPosting,
        analysisType: 'salary',
        language,
      });

      const competitivenessAnalysis = await analyzeJobWithAI({
        jobPosting,
        resumeData,
        analysisType: 'competitiveness',
        language,
      });

      const suggestionsAnalysis = await analyzeJobWithAI({
        jobPosting,
        resumeData,
        analysisType: 'suggestions',
        language,
      });

      // Parse AI responses
      const result: AnalysisResult = {
        keywords: parseKeywords(keywordsAnalysis),
        requirements: parseRequirements(requirementsAnalysis),
        salary: parseSalary(salaryAnalysis),
        competitiveness: parseCompetitiveness(competitivenessAnalysis),
        suggestions: parseSuggestions(suggestionsAnalysis),
      };

      setAnalysisResult(result);
      onAnalysisComplete(result);
    } catch (error) {
      console.error('Job analysis failed:', error);
      setError('Job analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const optimizeResume = async () => {
    if (!analysisResult) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const optimization = await optimizeResumeWithAI(
        resumeData,
        jobPosting,
        language
      );

      setAnalysisResult((prev) =>
        prev
          ? {
              ...prev,
              optimizedResume: optimization,
            }
          : null
      );

      setCurrentStep('interview');
    } catch (error) {
      console.error('Resume optimization failed:', error);
      setError('Resume optimization failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateQuestions = async () => {
    if (!analysisResult) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const questions = await generateInterviewQuestions(
        jobPosting,
        resumeData,
        language
      );

      setAnalysisResult((prev) =>
        prev
          ? {
              ...prev,
              interviewQuestions: questions,
            }
          : null
      );
    } catch (error) {
      console.error('Interview questions generation failed:', error);
      setError('Failed to generate interview questions. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const parseKeywords = (text: string): string[] => {
    return text
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .slice(0, 15);
  };

  const parseRequirements = (text: string): string[] => {
    return text
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .slice(0, 10);
  };

  const parseSalary = (text: string): any => {
    // Simple parsing - in production, use more sophisticated parsing
    const numbers = text.match(/\d+/g)?.map(Number) || [];
    return {
      min: numbers[0] || undefined,
      max: numbers[1] || undefined,
      currency: 'USD',
      advice: text
        .split('\n')
        .filter((line) => line.includes('advice') || line.includes('tip')),
    };
  };

  const parseCompetitiveness = (text: string): any => {
    const scoreMatch = text.match(/(\d+)%|(\d+)\/100/);
    const score = scoreMatch ? parseInt(scoreMatch[1] || scoreMatch[2]) : 70;

    return {
      score,
      analysis: text
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .slice(0, 5),
    };
  };

  const parseSuggestions = (text: string): string[] => {
    return text
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .slice(0, 8);
  };

  return (
    <div className='space-y-6'>
      {/* Analysis Controls */}
      <div className='bg-white rounded-lg p-6 shadow-sm border'>
        <div className='flex items-center justify-between mb-4'>
          <h3 className='text-lg font-semibold text-gray-900 flex items-center'>
            <Brain className='h-5 w-5 mr-2 text-blue-600' />
            AI Job Analysis
          </h3>
          <div className='flex space-x-2'>
            <button
              onClick={analyzeJob}
              disabled={isAnalyzing}
              className='flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50'
            >
              {isAnalyzing ? (
                <Loader2 className='h-4 w-4 mr-2 animate-spin' />
              ) : (
                <Sparkles className='h-4 w-4 mr-2' />
              )}
              Analyze Job
            </button>
          </div>
        </div>

        {error && (
          <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded-lg'>
            <div className='flex items-center'>
              <AlertCircle className='h-4 w-4 text-red-600 mr-2' />
              <span className='text-red-800'>{error}</span>
            </div>
          </div>
        )}

        {/* Progress Steps */}
        <div className='flex items-center space-x-4 mb-4'>
          <div
            className={`flex items-center ${
              currentStep === 'analysis' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'analysis'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200'
              }`}
            >
              1
            </div>
            <span className='ml-2 text-sm'>Analysis</span>
          </div>
          <div className='flex-1 h-px bg-gray-300' />
          <div
            className={`flex items-center ${
              currentStep === 'optimization' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'optimization'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200'
              }`}
            >
              2
            </div>
            <span className='ml-2 text-sm'>Optimization</span>
          </div>
          <div className='flex-1 h-px bg-gray-300' />
          <div
            className={`flex items-center ${
              currentStep === 'interview' ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'interview'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200'
              }`}
            >
              3
            </div>
            <span className='ml-2 text-sm'>Interview Prep</span>
          </div>
        </div>
      </div>

      {/* Analysis Results */}
      {analysisResult && (
        <div className='space-y-6'>
          {/* Keywords */}
          <div className='bg-white rounded-lg p-6 shadow-sm border'>
            <h4 className='text-lg font-semibold mb-4 flex items-center'>
              <Target className='h-5 w-5 mr-2 text-green-600' />
              Key Skills & Keywords
            </h4>
            <div className='flex flex-wrap gap-2'>
              {analysisResult.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className='px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm'
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          {/* Requirements */}
          <div className='bg-white rounded-lg p-6 shadow-sm border'>
            <h4 className='text-lg font-semibold mb-4 flex items-center'>
              <CheckCircle className='h-5 w-5 mr-2 text-purple-600' />
              Job Requirements
            </h4>
            <ul className='space-y-2'>
              {analysisResult.requirements.map((req, index) => (
                <li key={index} className='flex items-start'>
                  <CheckCircle className='h-4 w-4 text-purple-600 mr-2 mt-0.5 flex-shrink-0' />
                  <span className='text-gray-700'>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Competitiveness */}
          <div className='bg-white rounded-lg p-6 shadow-sm border'>
            <h4 className='text-lg font-semibold mb-4 flex items-center'>
              <TrendingUp className='h-5 w-5 mr-2 text-orange-600' />
              Competitiveness Analysis
            </h4>
            <div className='mb-4'>
              <div className='flex items-center justify-between mb-2'>
                <span className='text-sm text-gray-600'>Match Score</span>
                <span className='text-lg font-semibold text-orange-600'>
                  {analysisResult.competitiveness.score}%
                </span>
              </div>
              <div className='w-full bg-gray-200 rounded-full h-2'>
                <div
                  className='bg-orange-600 h-2 rounded-full transition-all duration-300'
                  style={{ width: `${analysisResult.competitiveness.score}%` }}
                />
              </div>
            </div>
            <ul className='space-y-1'>
              {analysisResult.competitiveness.analysis.map((item, index) => (
                <li key={index} className='text-sm text-gray-600'>
                  • {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Salary Analysis */}
          {analysisResult.salary.min && (
            <div className='bg-white rounded-lg p-6 shadow-sm border'>
              <h4 className='text-lg font-semibold mb-4 flex items-center'>
                <DollarSign className='h-5 w-5 mr-2 text-green-600' />
                Salary Analysis
              </h4>
              <div className='mb-4'>
                <div className='text-2xl font-bold text-green-600'>
                  ${analysisResult.salary.min.toLocaleString()} - $
                  {analysisResult.salary.max?.toLocaleString()}
                </div>
                <div className='text-sm text-gray-600'>
                  Estimated salary range
                </div>
              </div>
              {analysisResult.salary.advice.length > 0 && (
                <div>
                  <h5 className='font-medium mb-2'>Salary Negotiation Tips:</h5>
                  <ul className='space-y-1'>
                    {analysisResult.salary.advice.map((tip, index) => (
                      <li key={index} className='text-sm text-gray-600'>
                        • {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Resume Optimization */}
          {analysisResult.optimizedResume && (
            <div className='bg-white rounded-lg p-6 shadow-sm border'>
              <h4 className='text-lg font-semibold mb-4 flex items-center'>
                <FileText className='h-5 w-5 mr-2 text-blue-600' />
                Resume Optimization
              </h4>
              <div className='mb-4'>
                <div className='flex items-center justify-between mb-2'>
                  <span className='text-sm text-gray-600'>ATS Score</span>
                  <span className='text-lg font-semibold text-blue-600'>
                    {analysisResult.optimizedResume.atsScore}%
                  </span>
                </div>
                <div className='w-full bg-gray-200 rounded-full h-2'>
                  <div
                    className='bg-blue-600 h-2 rounded-full transition-all duration-300'
                    style={{
                      width: `${analysisResult.optimizedResume.atsScore}%`,
                    }}
                  />
                </div>
              </div>

              {analysisResult.optimizedResume.skillSuggestions.length > 0 && (
                <div className='mb-4'>
                  <h5 className='font-medium mb-2'>Suggested Skills to Add:</h5>
                  <div className='flex flex-wrap gap-2'>
                    {analysisResult.optimizedResume.skillSuggestions.map(
                      (skill, index) => (
                        <span
                          key={index}
                          className='px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm'
                        >
                          {skill}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interview Questions */}
          {analysisResult.interviewQuestions && (
            <div className='bg-white rounded-lg p-6 shadow-sm border'>
              <h4 className='text-lg font-semibold mb-4 flex items-center'>
                <Users className='h-5 w-5 mr-2 text-purple-600' />
                Interview Preparation
              </h4>
              <div className='space-y-3'>
                {analysisResult.interviewQuestions.map((question, index) => (
                  <div key={index} className='p-3 bg-purple-50 rounded-lg'>
                    <span className='text-sm font-medium text-purple-800'>
                      Q{index + 1}:
                    </span>
                    <span className='text-sm text-gray-700 ml-2'>
                      {question}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className='flex space-x-4'>
            {currentStep === 'analysis' && (
              <button
                onClick={optimizeResume}
                disabled={isAnalyzing}
                className='flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50'
              >
                {isAnalyzing ? (
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                ) : (
                  <Sparkles className='h-4 w-4 mr-2' />
                )}
                Optimize Resume
              </button>
            )}

            {currentStep === 'optimization' && (
              <button
                onClick={generateQuestions}
                disabled={isAnalyzing}
                className='flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50'
              >
                {isAnalyzing ? (
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                ) : (
                  <Users className='h-4 w-4 mr-2' />
                )}
                Generate Interview Questions
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
