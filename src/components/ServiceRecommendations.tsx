import React, { useState } from 'react';
import { 
  FileText, 
  Globe, 
  Briefcase, 
  MessageSquare, 
  Users, 
  Target,
  Star,
  CheckCircle,
  ArrowRight,
  Zap,
  Award,
  TrendingUp,
  DollarSign,
  Clock
} from 'lucide-react';
import { JobAnalysisSuggestions } from './JobAnalysisForm';
import { ResumeData } from '../types/resume';

interface ServiceRecommendationsProps {
  analysisResult: JobAnalysisSuggestions;
  resumeData: ResumeData;
  jobPosting: string;
  competitiveScore: number;
  onServiceSelect: (serviceType: string) => void;
}

interface ServiceOption {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  bgColor: string;
  features: string[];
  recommended?: boolean;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: string;
  successRate: string;
}

export default function ServiceRecommendations({ 
  analysisResult, 
  resumeData, 
  jobPosting, 
  competitiveScore,
  onServiceSelect 
}: ServiceRecommendationsProps) {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  // Xizmatlar ro'yxati
  const services: ServiceOption[] = [
    {
      id: 'professional-resume',
      title: 'Professional Resume',
      description: 'ATS-optimized va kalit so\'zlar bilan to\'ldirilgan professional resume',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 border-blue-200',
      features: [
        'ATS-friendly format',
        'Kalit so\'zlar optimizatsiyasi',
        'Professional dizayn',
        'Ko\'p tilli qo\'llab-quvvatlash',
        'PDF export'
      ],
      recommended: competitiveScore < 70,
      priority: 'high',
      estimatedTime: '5-10 daqiqa',
      successRate: '95%'
    },
    {
      id: 'upwork-proposal',
      title: 'Upwork Proposal',
      description: 'Upwork loyihalari uchun professional va ta\'sirchan proposal',
      icon: Globe,
      color: 'text-green-600',
      bgColor: 'bg-green-50 border-green-200',
      features: [
        'Mijoz ehtiyojlariga qaratilgan',
        'Kalit so\'zlar bilan optimizatsiya',
        'Raqobatbardosh narx taklifi',
        'Portfolio integration',
        'Success rate oshirish'
      ],
      recommended: jobPosting.toLowerCase().includes('freelance') || jobPosting.toLowerCase().includes('remote'),
      priority: 'high',
      estimatedTime: '3-5 daqiqa',
      successRate: '85%'
    },
    {
      id: 'kwork-description',
      title: 'Kwork Xizmat Tavsifi',
      description: 'Kwork platformasi uchun professional xizmat tavsifi',
      icon: Briefcase,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 border-orange-200',
      features: [
        'Rus tili bozori uchun',
        'SEO-optimized tavsif',
        'Raqobatbardosh narx',
        'Portfolio namunalari',
        'Tez javob kafolati'
      ],
      recommended: analysisResult.keywordMatches.some(k => 
        ['веб', 'сайт', 'разработка', 'дизайн'].some(ru => k.toLowerCase().includes(ru))
      ),
      priority: 'medium',
      estimatedTime: '3-5 daqiqa',
      successRate: '80%'
    },
    {
      id: 'linkedin-optimization',
      title: 'LinkedIn Profile Optimization',
      description: 'LinkedIn profilingizni professional darajada optimizatsiya qilish',
      icon: Users,
      color: 'text-blue-700',
      bgColor: 'bg-blue-50 border-blue-300',
      features: [
        'Professional headline',
        'Kalit so\'zlar optimizatsiyasi',
        'Network building maslahatlar',
        'Content strategy',
        'Recruiter attention'
      ],
      recommended: competitiveScore >= 70,
      priority: 'medium',
      estimatedTime: '10-15 daqiqa',
      successRate: '90%'
    },
    {
      id: 'interview-preparation',
      title: 'Interview Preparation',
      description: 'Suhbatga tayyorgarlik va javoblar strategiyasi',
      icon: MessageSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 border-purple-200',
      features: [
        'Texnik savollar tayyorlash',
        'STAR method',
        'Salary negotiation',
        'Portfolio presentation',
        'Confidence building'
      ],
      recommended: competitiveScore >= 60,
      priority: 'medium',
      estimatedTime: '15-20 daqiqa',
      successRate: '88%'
    },
    {
      id: 'portfolio-website',
      title: 'Portfolio Website Template',
      description: 'Professional portfolio website uchun template va maslahatlar',
      icon: Target,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 border-indigo-200',
      features: [
        'Modern dizayn template',
        'Responsive layout',
        'SEO optimization',
        'Performance tuning',
        'Deployment guide'
      ],
      recommended: analysisResult.suggestedSkills.some(skill => 
        ['frontend', 'web', 'design', 'ui', 'ux'].some(term => 
          skill.toLowerCase().includes(term)
        )
      ),
      priority: 'low',
      estimatedTime: '20-30 daqiqa',
      successRate: '92%'
    },
    {
      id: 'salary-negotiation',
      title: 'Salary Negotiation Guide',
      description: 'Maosh bo\'yicha muzokara olib borish strategiyasi',
      icon: DollarSign,
      color: 'text-green-700',
      bgColor: 'bg-green-50 border-green-300',
      features: [
        'Market rate research',
        'Negotiation tactics',
        'Value proposition',
        'Counter-offer strategy',
        'Benefits optimization'
      ],
      recommended: competitiveScore >= 80,
      priority: 'low',
      estimatedTime: '10-15 daqiqa',
      successRate: '85%'
    },
    {
      id: 'skill-development',
      title: 'Skill Development Plan',
      description: 'Etishmayotgan ko\'nikmalarni o\'rganish rejasi',
      icon: TrendingUp,
      color: 'text-red-600',
      bgColor: 'bg-red-50 border-red-200',
      features: [
        'Personalized learning path',
        'Resource recommendations',
        'Timeline planning',
        'Progress tracking',
        'Certification guidance'
      ],
      recommended: analysisResult.missingSkills.length > 3,
      priority: competitiveScore < 50 ? 'high' : 'medium',
      estimatedTime: '15-25 daqiqa',
      successRate: '78%'
    }
  ];

  // Xizmatlarni prioritet bo'yicha saralash
  const sortedServices = services.sort((a, b) => {
    if (a.recommended && !b.recommended) return -1;
    if (!a.recommended && b.recommended) return 1;
    
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId);
    onServiceSelect(serviceId);
  };

  const getRecommendationBadge = (service: ServiceOption) => {
    if (service.recommended) {
      return (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full flex items-center">
          <Star className="h-3 w-3 mr-1" />
          Tavsiya
        </div>
      );
    }
    return null;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center mb-6">
        <div className="p-2 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg mr-3">
          <Award className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">🎯 Sizga Tavsiya Etiladigan Xizmatlar</h2>
          <p className="text-sm text-gray-600">Ish eloni tahlili asosida eng mos xizmatlarni tanlang</p>
        </div>
      </div>

      {/* Raqobatchilik darajasi asosida umumiy tavsiya */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
        <h3 className="font-medium text-blue-800 mb-2 flex items-center">
          <Target className="h-4 w-4 mr-2" />
          Sizning holatingizdagi tavsiyalar:
        </h3>
        <div className="text-sm text-blue-700">
          {competitiveScore >= 80 && (
            <p>🎉 Ajoyib! Siz bu lavozim uchun ideal nomzod ko'rinasiz. LinkedIn optimizatsiya va interview tayyorgarligiga e'tibor bering.</p>
          )}
          {competitiveScore >= 60 && competitiveScore < 80 && (
            <p>👍 Yaxshi natija! Professional resume va Upwork proposal bilan muvaffaqiyat ehtimolini oshiring.</p>
          )}
          {competitiveScore >= 40 && competitiveScore < 60 && (
            <p>⚡ O'rtacha natija. Resume optimizatsiya va ko'nikmalar rivojlantirish rejasiga e'tibor bering.</p>
          )}
          {competitiveScore < 40 && (
            <p>🔥 Qo'shimcha tayyorgarlik kerak. Ko'nikmalar rivojlantirish va professional resume yaratishdan boshlang.</p>
          )}
        </div>
      </div>

      {/* Xizmatlar grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedServices.map((service) => {
          const Icon = service.icon;
          const isSelected = selectedService === service.id;
          
          return (
            <div
              key={service.id}
              className={`
                relative p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-lg
                ${isSelected 
                  ? 'border-blue-500 bg-blue-50 shadow-lg transform scale-105' 
                  : `border-gray-200 hover:border-gray-300 ${service.bgColor}`
                }
              `}
              onClick={() => handleServiceSelect(service.id)}
            >
              {getRecommendationBadge(service)}
              
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${service.bgColor}`}>
                  <Icon className={`h-6 w-6 ${service.color}`} />
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${getPriorityColor(service.priority)}`}>
                    {service.priority === 'high' ? 'Yuqori' : service.priority === 'medium' ? 'O\'rta' : 'Past'}
                  </span>
                  <div className="flex items-center text-xs text-gray-600">
                    <Clock className="h-3 w-3 mr-1" />
                    {service.estimatedTime}
                  </div>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">{service.title}</h3>
              <p className="text-sm text-gray-600 mb-3">{service.description}</p>

              <div className="space-y-2 mb-4">
                {service.features.slice(0, 3).map((feature, index) => (
                  <div key={index} className="flex items-center text-xs text-gray-700">
                    <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                    {feature}
                  </div>
                ))}
                {service.features.length > 3 && (
                  <div className="text-xs text-gray-500">
                    +{service.features.length - 3} boshqa xususiyat
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center text-xs text-green-600">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  <span className="font-medium">{service.successRate} muvaffaqiyat</span>
                </div>
                
                <button
                  className={`
                    flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-medium transition-colors duration-200
                    ${isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  {isSelected ? (
                    <>
                      <CheckCircle className="h-3 w-3" />
                      <span>Tanlandi</span>
                    </>
                  ) : (
                    <>
                      <span>Tanlash</span>
                      <ArrowRight className="h-3 w-3" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tanlangan xizmat uchun qo'shimcha ma'lumot */}
      {selectedService && (
        <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-green-800 mb-1">
                🎉 Ajoyib tanlov! "{sortedServices.find(s => s.id === selectedService)?.title}" xizmati tanlandi
              </h4>
              <p className="text-sm text-green-700">
                Keyingi qadamga o'tish uchun "Keyingi" tugmasini bosing
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              <span className="text-sm font-medium text-green-800">Tayyor!</span>
            </div>
          </div>
        </div>
      )}

      {/* Qo'shimcha maslahatlar */}
      <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium text-gray-800 mb-2 flex items-center">
          <Briefcase className="h-4 w-4 mr-2" />
          💡 Professional Maslahatlar:
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
          <div>
            <h5 className="font-medium text-gray-700">Darhol boshlash uchun:</h5>
            <ul className="mt-1 space-y-1">
              <li>• Professional Resume (ATS-optimized)</li>
              <li>• Upwork/Freelance Proposal</li>
              <li>• LinkedIn Profile Update</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-700">Uzoq muddatli muvaffaqiyat:</h5>
            <ul className="mt-1 space-y-1">
              <li>• Ko'nikmalar rivojlantirish</li>
              <li>• Portfolio yaratish</li>
              <li>• Network building</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}