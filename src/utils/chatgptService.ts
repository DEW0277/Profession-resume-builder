// ChatGPT API Service for AI-powered resume and job analysis
import { jobAnalysisCache, withCache } from './cacheService';
import { aiRateLimiter, withRateLimit } from './rateLimiter';
import { SecurityValidator } from './securityValidator';
import { logError, handleAIError } from './errorHandler';

export interface ChatGPTMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatGPTResponse {
  content: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface JobAnalysisPrompt {
  jobPosting: string;
  resumeData?: any;
  analysisType:
    | 'keywords'
    | 'requirements'
    | 'salary'
    | 'competitiveness'
    | 'suggestions';
  language?: string;
}

export interface CoverLetterPrompt {
  resumeData: any;
  jobPosting: string;
  language: string;
  style: 'professional' | 'creative' | 'concise' | 'detailed';
  focus: 'experience' | 'skills' | 'achievements' | 'culture-fit';
}

// Main ChatGPT API call
export const callChatGPT = async (
  messages: ChatGPTMessage[],
  model: string = 'gpt-3.5-turbo',
  temperature: number = 0.7,
  maxTokens: number = 1000
): Promise<ChatGPTResponse> => {
  const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

  if (!API_KEY) {
    throw new Error('OpenAI API key not found');
  }

  // Security validation for messages
  for (const message of messages) {
    const securityResult = SecurityValidator.preventXSS(message.content);
    if (!securityResult.isValid) {
      throw new Error('Potentially dangerous content detected in message');
    }
    message.content = securityResult.sanitizedValue!;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        max_tokens: maxTokens,
        temperature: temperature,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `ChatGPT API error: ${errorData.error?.message || 'Unknown error'}`
      );
    }

    const data = await response.json();
    return {
      content: data.choices[0].message.content,
      usage: data.usage,
    };
  } catch (error) {
    const appError = handleAIError(error, 'ChatGPT', JSON.stringify(messages));
    logError(appError, 'callChatGPT');
    throw error;
  }
};

// AI-powered job analysis
export const analyzeJobWithAI = async (
  prompt: JobAnalysisPrompt
): Promise<string> => {
  // Security validation
  const securityResult = SecurityValidator.preventXSS(prompt.jobPosting);
  if (!securityResult.isValid) {
    throw new Error('Potentially dangerous content detected in job posting');
  }

  const sanitizedJobPosting = securityResult.sanitizedValue!;

  // Check cache first
  const cacheKey = `jobAnalysis:${prompt.analysisType}:${sanitizedJobPosting}`;
  const cached = jobAnalysisCache.get<string>(cacheKey);
  if (cached) {
    return cached;
  }

  // Rate limiting
  const rateLimitInfo = aiRateLimiter.getInfo('user');
  if (rateLimitInfo.isLimited) {
    throw new Error(
      `AI analysis rate limit exceeded. Try again in ${Math.ceil(
        (rateLimitInfo.resetTime - Date.now()) / 1000
      )} seconds.`
    );
  }

  const systemMessage = `You are an expert HR analyst and career advisor. Analyze job postings and provide professional insights.`;

  const userMessage = `Please analyze this job posting and provide ${
    prompt.analysisType
  } analysis:

Job Posting:
${sanitizedJobPosting}

${
  prompt.resumeData
    ? `Resume Data: ${JSON.stringify(prompt.resumeData, null, 2)}`
    : ''
}

Analysis Type: ${prompt.analysisType}
Language: ${prompt.language || 'English'}

Please provide detailed, actionable insights.`;

  const messages: ChatGPTMessage[] = [
    { role: 'system', content: systemMessage },
    { role: 'user', content: userMessage },
  ];

  try {
    const response = await withRateLimit(aiRateLimiter, 'user', () =>
      callChatGPT(messages, 'gpt-3.5-turbo', 0.3, 1500)
    );

    // Cache the result
    jobAnalysisCache.set(cacheKey, response.content, 1800000); // 30 minutes

    return response.content;
  } catch (error) {
    const appError = handleAIError(error, 'JobAnalysis', sanitizedJobPosting);
    logError(appError, 'analyzeJobWithAI');
    throw error;
  }
};

// AI-powered cover letter generation
export const generateAICoverLetter = async (
  prompt: CoverLetterPrompt
): Promise<string> => {
  // Security validation
  const securityResult = SecurityValidator.preventXSS(prompt.jobPosting);
  if (!securityResult.isValid) {
    throw new Error('Potentially dangerous content detected in job posting');
  }

  const sanitizedJobPosting = securityResult.sanitizedValue!;

  // Check cache first
  const cacheKey = `coverLetter:${prompt.style}:${prompt.focus}:${sanitizedJobPosting}`;
  const cached = jobAnalysisCache.get<string>(cacheKey);
  if (cached) {
    return cached;
  }

  // Rate limiting
  const rateLimitInfo = aiRateLimiter.getInfo('user');
  if (rateLimitInfo.isLimited) {
    throw new Error(
      `AI generation rate limit exceeded. Try again in ${Math.ceil(
        (rateLimitInfo.resetTime - Date.now()) / 1000
      )} seconds.`
    );
  }

  const systemMessage = `You are a professional resume writer and career coach. Create compelling, ATS-optimized cover letters that match job requirements.`;

  const userMessage = `Generate a professional cover letter with the following specifications:

Language: ${prompt.language}
Style: ${prompt.style}
Focus: ${prompt.focus}

Job Posting:
${sanitizedJobPosting}

Resume Summary:
${prompt.resumeData.personalInfo?.summary || 'N/A'}

Key Experiences:
${
  prompt.resumeData.experiences
    ?.map((exp: any) => `${exp.position} at ${exp.company}: ${exp.description}`)
    .join('\n') || 'N/A'
}

Key Skills:
${prompt.resumeData.skills?.map((skill: any) => skill.name).join(', ') || 'N/A'}

Please create a compelling, professional cover letter that highlights relevant experience and skills.`;

  const messages: ChatGPTMessage[] = [
    { role: 'system', content: systemMessage },
    { role: 'user', content: userMessage },
  ];

  try {
    const response = await withRateLimit(aiRateLimiter, 'user', () =>
      callChatGPT(messages, 'gpt-3.5-turbo', 0.7, 1200)
    );

    // Cache the result
    jobAnalysisCache.set(cacheKey, response.content, 1800000); // 30 minutes

    return response.content;
  } catch (error) {
    const appError = handleAIError(error, 'CoverLetter', sanitizedJobPosting);
    logError(appError, 'generateAICoverLetter');
    throw error;
  }
};

// AI-powered resume optimization
export const optimizeResumeWithAI = async (
  resumeData: any,
  jobPosting: string,
  language: string = 'English'
): Promise<{
  optimizedSummary: string;
  skillSuggestions: string[];
  experienceEnhancements: string[];
  atsScore: number;
}> => {
  // Security validation
  const securityResult = SecurityValidator.preventXSS(jobPosting);
  if (!securityResult.isValid) {
    throw new Error('Potentially dangerous content detected in job posting');
  }

  const sanitizedJobPosting = securityResult.sanitizedValue!;
  const sanitizedResumeData = SecurityValidator.sanitizeResumeData(resumeData);

  // Check cache first
  const cacheKey = `resumeOptimization:${language}:${sanitizedJobPosting}`;
  const cached = jobAnalysisCache.get<any>(cacheKey);
  if (cached) {
    return cached;
  }

  // Rate limiting
  const rateLimitInfo = aiRateLimiter.getInfo('user');
  if (rateLimitInfo.isLimited) {
    throw new Error(
      `AI optimization rate limit exceeded. Try again in ${Math.ceil(
        (rateLimitInfo.resetTime - Date.now()) / 1000
      )} seconds.`
    );
  }

  const systemMessage = `You are an expert resume writer and ATS optimization specialist.`;

  const userMessage = `Please optimize this resume for the job posting:

Job Posting:
${sanitizedJobPosting}

Current Resume:
${JSON.stringify(sanitizedResumeData, null, 2)}

Language: ${language}

Please provide:
1. Optimized professional summary
2. Skill suggestions to add
3. Experience enhancement suggestions
4. Estimated ATS compatibility score (0-100)

Format your response as JSON with keys: optimizedSummary, skillSuggestions, experienceEnhancements, atsScore`;

  const messages: ChatGPTMessage[] = [
    { role: 'system', content: systemMessage },
    { role: 'user', content: userMessage },
  ];

  try {
    const response = await withRateLimit(aiRateLimiter, 'user', () =>
      callChatGPT(messages, 'gpt-3.5-turbo', 0.3, 2000)
    );

    let result;
    try {
      result = JSON.parse(response.content);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      result = {
        optimizedSummary: sanitizedResumeData.personalInfo?.summary || '',
        skillSuggestions: [],
        experienceEnhancements: [],
        atsScore: 70,
      };
    }

    // Cache the result
    jobAnalysisCache.set(cacheKey, result, 1800000); // 30 minutes

    return result;
  } catch (error) {
    const appError = handleAIError(
      error,
      'ResumeOptimization',
      sanitizedJobPosting
    );
    logError(appError, 'optimizeResumeWithAI');
    throw error;
  }
};

// AI-powered interview preparation
export const generateInterviewQuestions = async (
  jobPosting: string,
  resumeData: any,
  language: string = 'English'
): Promise<string[]> => {
  // Security validation
  const securityResult = SecurityValidator.preventXSS(jobPosting);
  if (!securityResult.isValid) {
    throw new Error('Potentially dangerous content detected in job posting');
  }

  const sanitizedJobPosting = securityResult.sanitizedValue!;
  const sanitizedResumeData = SecurityValidator.sanitizeResumeData(resumeData);

  // Check cache first
  const cacheKey = `interviewQuestions:${language}:${sanitizedJobPosting}`;
  const cached = jobAnalysisCache.get<string[]>(cacheKey);
  if (cached) {
    return cached;
  }

  // Rate limiting
  const rateLimitInfo = aiRateLimiter.getInfo('user');
  if (rateLimitInfo.isLimited) {
    throw new Error(
      `AI question generation rate limit exceeded. Try again in ${Math.ceil(
        (rateLimitInfo.resetTime - Date.now()) / 1000
      )} seconds.`
    );
  }

  const systemMessage = `You are an expert interviewer and career coach.`;

  const userMessage = `Based on this job posting and resume, generate 10 relevant interview questions:

Job Posting:
${sanitizedJobPosting}

Resume:
${JSON.stringify(sanitizedResumeData, null, 2)}

Language: ${language}

Generate a mix of technical, behavioral, and situational questions.`;

  const messages: ChatGPTMessage[] = [
    { role: 'system', content: systemMessage },
    { role: 'user', content: userMessage },
  ];

  try {
    const response = await withRateLimit(aiRateLimiter, 'user', () =>
      callChatGPT(messages, 'gpt-3.5-turbo', 0.5, 1000)
    );

    // Parse questions from response
    const questions = response.content
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line) => line.replace(/^\d+\.\s*/, '').trim())
      .slice(0, 10);

    // Cache the result
    jobAnalysisCache.set(cacheKey, questions, 1800000); // 30 minutes

    return questions;
  } catch (error) {
    const appError = handleAIError(
      error,
      'InterviewQuestions',
      sanitizedJobPosting
    );
    logError(appError, 'generateInterviewQuestions');
    throw error;
  }
};
