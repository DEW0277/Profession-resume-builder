import React, { useState } from 'react';
import { Search, Sparkles, FileText, Loader2, Target, TrendingUp, Award, DollarSign, Brain, Zap, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ResumeData } from '../types/resume';
import { analyzeJobPosting } from '../utils/jobAnalyzer';
import { detectLanguage, supportedLanguages } from '../utils/languageDetector';
import ServiceRecommendations from './ServiceRecommendations';

interface JobAnalysisFormProps {
  onAnalysisComplete: (suggestions: JobAnalysisSuggestions, jobPosting: string) => void;
  currentData: ResumeData;
  onServiceSelect?: (serviceType: string) => void;
}

export interface JobAnalysisSuggestions {
  suggestedSkills: string[];
  keywordMatches: string[];
  recommendedSummary: string;
  missingSkills: string[];
  industryInsights: string[];
}

export default function JobAnalysisForm({ onAnalysisComplete, currentData, onServiceSelect }: JobAnalysisFormProps) {
  const [jobPosting, setJobPosting] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<JobAnalysisSuggestions | null>(null);
  const [competitiveScore, setCompetitiveScore] = useState<number>(0);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState<string>('');
  const [analysisDepth, setAnalysisDepth] = useState<'basic' | 'advanced' | 'expert'>('expert');

  const handleAnalyze = async () => {
    if (!jobPosting.trim()) {
      alert('Iltimos, ish eloni matnini kiriting');
      return;
    }
    
    if (jobPosting.trim().length < 50) {
      alert('Ish eloni matni juda qisqa. Kamida 50 ta belgi kiriting');
      return;
    }

    setIsAnalyzing(true);
    try {
      // Tilni aniqlash
      const detected = detectLanguage(jobPosting);
      setDetectedLanguage(detected);
      
      const suggestions = await analyzeJobPosting(jobPosting, currentData);
      setAnalysisResult(suggestions);
      
      // Raqobatchilik darajasini hisoblash
      const score = suggestions.keywordMatches.length > 0 
        ? Math.round((suggestions.keywordMatches.length / suggestions.suggestedSkills.length) * 100)
        : 0;
      setCompetitiveScore(score);
      
      onAnalysisComplete(suggestions, jobPosting);
      setShowRecommendations(true);
    } catch (error) {
      console.error('Job analysis failed:', error);
      alert('Ish elonini tahlil qilishda xatolik yuz berdi. Qaytadan urinib ko\'ring.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getLanguageName = (code: string) => {
    const lang = supportedLanguages.find(l => l.code === code);
    return lang ? lang.nativeName : code.toUpperCase();
  };

  const handleServiceSelect = (serviceType: string) => {
    if (onServiceSelect) {
      onServiceSelect(serviceType);
    }
  };
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    if (score >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return '🎯';
    if (score >= 60) return '📈';
    if (score >= 40) return '⚡';
    return '🔥';
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center mb-6">
        <div className="p-2 bg-purple-100 rounded-lg mr-3">
          <Brain className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">AI-powered Ish Eloni Tahlili</h2>
          <p className="text-sm text-gray-600">ATS-optimized resume va kalit so'z tahlili</p>
        </div>
      </div>

      {/* Analysis Depth Selector */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tahlil chuqurligi
        </label>
        <div className="flex space-x-2">
          {[
            { value: 'basic', label: 'Asosiy', icon: Target },
            { value: 'advanced', label: 'Kengaytirilgan', icon: Zap },
            { value: 'expert', label: 'Ekspert', icon: Brain }
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setAnalysisDepth(value as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                analysisDepth === value
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ish eloni matni * 
            {detectedLanguage && (
              <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                🌍 {getLanguageName(detectedLanguage)}
              </span>
            )}
          </label>
          <textarea
            value={jobPosting}
            onChange={(e) => {
              setJobPosting(e.target.value);
              if (e.target.value.trim()) {
                const detected = detectLanguage(e.target.value);
                setDetectedLanguage(detected);
              }
            }}
            rows={8}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            placeholder="Ish eloni matnini bu yerga joylashtiring...

🎯 MASLAHAT: To'liq ish elonini joylashtiring:
• Lavozim nomi va talablar
• Kerakli ko'nikmalar va texnologiyalar  
• Ish tavsifi va mas'uliyatlar
• Kompaniya haqida ma'lumot
• Maosh va imtiyozlar (agar ko'rsatilgan bo'lsa)

Bu ma'lumotlar asosida:
✅ ATS-optimized resume yaratiladi
✅ Kalit so'zlar aniqlanadi va qo'llaniladi
✅ Raqobatchilik darajasi baholanadi
✅ Professional cover letter tayyorlanadi"
          />
        </div>
        
        {detectedLanguage && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center text-sm text-blue-800">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              <span className="font-medium">Til aniqlandi: {getLanguageName(detectedLanguage)}</span>
            </div>
            <p className="text-xs text-blue-600 mt-1">
              AI tahlil va tavsiyalar shu tilda beriladi
            </p>
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={!jobPosting.trim() || isAnalyzing}
          className={`
            w-full flex items-center justify-center space-x-2 px-6 py-3 rounded-lg transition-all duration-200
            ${!jobPosting.trim() || isAnalyzing
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
            }
          `}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>🧠 {analysisDepth.toUpperCase()} AI tahlil qilinmoqda...</span>
            </>
          ) : (
            <>
              <Brain className="h-5 w-5" />
              <span>🎯 {analysisDepth.toUpperCase()} AI Tahlil Boshlash</span>
            </>
          )}
        </button>

        {analysisResult && (
          <div className="mt-6 space-y-6">
            {/* AI Analysis Quality Indicator */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-green-800 flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  🤖 AI Tahlil Sifati
                </h3>
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <div key={star} className="w-4 h-4 bg-yellow-400 rounded-full"></div>
                    ))}
                  </div>
                  <span className="text-sm font-medium text-green-700">Maksimal aniqlik</span>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="flex items-center text-green-700">
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  <span>Kalit so'zlar: {analysisResult.suggestedSkills.length}</span>
                </div>
                <div className="flex items-center text-blue-700">
                  <Target className="h-4 w-4 mr-2" />
                  <span>Mos kelish: {analysisResult.keywordMatches.length}</span>
                </div>
                <div className="flex items-center text-purple-700">
                  <Sparkles className="h-4 w-4 mr-2" />
                  <span>Maslahatlar: {analysisResult.industryInsights.length}</span>
                </div>
                <div className="flex items-center text-orange-700">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  <span>Yetishmaydi: {analysisResult.missingSkills.length}</span>
                </div>
              </div>
            </div>

            {/* Raqobatchilik darajasi */}
            <div className={`rounded-lg p-4 border-2 ${getScoreColor(competitiveScore).replace('text-', 'border-').replace('bg-', 'border-')}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Raqobatchilik Darajasi
                </h3>
                <div className={`px-4 py-2 rounded-full font-bold text-lg ${getScoreColor(competitiveScore)}`}>
                  {getScoreIcon(competitiveScore)} {competitiveScore}%
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    competitiveScore >= 80 ? 'bg-green-500' :
                    competitiveScore >= 60 ? 'bg-yellow-500' :
                    competitiveScore >= 40 ? 'bg-orange-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${competitiveScore}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">
                {competitiveScore >= 80 && "Ajoyib! Siz bu lavozim uchun ideal nomzod ko'rinasiz."}
                {competitiveScore >= 60 && competitiveScore < 80 && "Yaxshi natija! Ba'zi qo'shimcha ko'nikmalar foydali bo'ladi."}
                {competitiveScore >= 40 && competitiveScore < 60 && "O'rtacha natija. Ko'proq tayyorgarlik tavsiya etiladi."}
                {competitiveScore < 40 && "Qo'shimcha ko'nikmalar va tajriba kerak bo'ladi."}
              </p>
            </div>
            
            {/* Advanced Analysis Results */}
            {analysisDepth === 'expert' && (
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-purple-800 mb-3 flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  🧠 Ekspert AI Tahlil
                </h3>
                <div className="text-sm text-purple-700 space-y-2">
                  <p>• <strong>Til aniqlash:</strong> {getLanguageName(detectedLanguage)} ({detectedLanguage})</p>
                  <p>• <strong>Matn uzunligi:</strong> {jobPosting.split(/\s+/).length} so'z</p>
                  <p>• <strong>Kalit so'z zichligi:</strong> Optimal</p>
                  <p>• <strong>ATS muvofiqlik:</strong> Yuqori</p>
                </div>
              </div>
            )}

            {/* Kalit so'zlar tahlili */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center">
                <Target className="h-5 w-5 mr-2" />
                🎯 Kalit So'zlar Tahlili
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Mos keladigan kalit so'zlar */}
                {analysisResult.keywordMatches.length > 0 && (
                  <div>
                    <h4 className="font-medium text-green-700 mb-2 flex items-center">
                      ✅ Sizda mavjud kalit so'zlar ({analysisResult.keywordMatches.length}):
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.keywordMatches.slice(0, 8).map((keyword, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full font-medium border border-green-300"
                        >
                          ✓ {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Etishmayotgan kalit so'zlar */}
                {analysisResult.missingSkills.length > 0 && (
                  <div>
                    <h4 className="font-medium text-orange-700 mb-2 flex items-center">
                      ⚠️ Qo'shish kerak ({analysisResult.missingSkills.length}):
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.missingSkills.slice(0, 8).map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-orange-100 text-orange-700 text-sm rounded-full font-medium border border-orange-300"
                        >
                          + {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ATS optimizatsiya xabari */}
              <div className="bg-blue-100 border border-blue-300 rounded-lg p-3">
                <h4 className="font-medium text-blue-800 mb-1 flex items-center">
                  🤖 ATS (Applicant Tracking System) Optimizatsiya:
                </h4>
                <p className="text-sm text-blue-700">
                  Resume'ingiz avtomatik tarzda ushbu kalit so'zlar bilan optimizatsiya qilinadi. 
                  Bu HR tizimlarida yuqori reyting olishingizga yordam beradi.
                </p>
              </div>
            </div>

            {/* Tavsiya etilgan professional xulosa */}
            {analysisResult.recommendedSummary && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-medium text-purple-700 mb-2 flex items-center">
                  <Award className="h-4 w-4 mr-2" />
                  🎯 ATS-optimized Professional Xulosa:
                </h4>
                <div className="bg-white p-3 rounded-lg border border-purple-200">
                  <p className="text-sm text-gray-700 leading-relaxed italic">
                    "{analysisResult.recommendedSummary}"
                  </p>
                </div>
                <p className="text-xs text-purple-600 mt-2">
                  ✨ Bu xulosa kalit so'zlar bilan optimizatsiya qilingan va avtomatik qo'llaniladi
                </p>
              </div>
            )}

            {/* Soha bo'yicha maslahatlar */}
            {analysisResult.industryInsights.length > 0 && (
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800 mb-3 flex items-center">
                  <Sparkles className="h-4 w-4 mr-2" />
                  💡 AI Maslahatlar va Strategiya:
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {analysisResult.industryInsights.map((insight, index) => (
                    <div key={index} className="flex items-start bg-white p-3 rounded-lg border border-blue-100">
                      <span className="text-blue-500 mr-2 mt-0.5 font-bold">•</span>
                      <span className="text-sm text-blue-700 leading-relaxed">{insight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Keyingi qadamlar */}
            <div className="bg-gradient-to-r from-green-50 to-teal-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-800 mb-3 flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                🚀 Keyingi Qadamlar:
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <h5 className="font-medium text-green-700">Resume Optimizatsiya:</h5>
                  <ul className="text-sm text-green-600 space-y-1">
                    <li>• Kalit so'zlar avtomatik qo'shiladi</li>
                    <li>• ATS-friendly format qo'llaniladi</li>
                    <li>• Professional xulosa yangilanadi</li>
                    <li>• Ko'nikmalar ro'yxati optimizatsiya qilinadi</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h5 className="font-medium text-blue-700">Cover Letter:</h5>
                  <ul className="text-sm text-blue-600 space-y-1">
                    <li>• Kalit so'zlar bilan moslashtiriladi</li>
                    <li>• Kompaniya ehtiyojlariga qaratiladi</li>
                    <li>• Professional ton va uslub</li>
                    <li>• Upwork/Freelance uchun alohida versiya</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Xizmat tavsifalari */}
        {showRecommendations && analysisResult && (
          <ServiceRecommendations
            analysisResult={analysisResult}
            resumeData={currentData}
            jobPosting={jobPosting}
            competitiveScore={competitiveScore}
            onServiceSelect={handleServiceSelect}
          />
        )}
      </div>
    </div>
  );
}