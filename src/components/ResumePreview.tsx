import React from 'react';
import { ResumeData } from '../types/resume';
import { Mail, Phone, MapPin, Calendar, Star, Award, TrendingUp, CheckCircle } from 'lucide-react';
import { detectLanguage, translate, formatDate, supportedLanguages } from '../utils/languageDetector';

interface ResumePreviewProps {
  data: ResumeData;
  jobPosting?: string;
  showMetrics?: boolean;
}

export default function ResumePreview({ data, jobPosting, showMetrics = true }: ResumePreviewProps) {
  const { personalInfo, experiences, education, skills } = data;
  
  // Agar ish eloni mavjud bo'lsa, tilni aniqlash
  const detectedLanguage = jobPosting ? detectLanguage(jobPosting) : 'uz';
  const langConfig = supportedLanguages.find(lang => lang.code === detectedLanguage) || supportedLanguages[0];
  const isRTL = langConfig.direction === 'rtl';

  // Resume metrics calculation
  const calculateResumeMetrics = () => {
    if (!data || !data.personalInfo) {
      return { experienceYears: 0, skillsCount: 0, educationLevel: 0, completenessScore: 0 };
    }
    
    const totalExperience = experiences.reduce((total, exp) => {
      if (!exp.startDate) return total;
      
      const start = new Date(exp.startDate);
      const end = exp.current ? new Date() : new Date(exp.endDate);
      const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      return total + Math.max(0, months);
    }, 0);
    
    const experienceYears = Math.floor(totalExperience / 12);
    const skillsCount = skills.length;
    const educationLevel = education.length;
    const completenessScore = Math.round(
      (personalInfo.fullName ? 15 : 0) +
      (personalInfo.email ? 15 : 0) +
      (personalInfo.phone ? 10 : 0) +
      (personalInfo.summary ? 20 : 0) +
      (experiences.length > 0 ? 25 : 0) +
      (education.length > 0 ? 10 : 0) +
      (skills.length > 0 ? 5 : 0)
    );
    
    return { experienceYears, skillsCount, educationLevel, completenessScore };
  };

  const metrics = calculateResumeMetrics();

  const renderStars = (level: string) => {
    const levels = { 'Boshlang\'ich': 1, 'O\'rta': 2, 'Yuqori': 3, 'Ekspert': 4 };
    const stars = levels[level as keyof typeof levels] || 2;
    
    return (
      <div className={`flex items-center space-x-1 ${isRTL ? 'flex-row-reverse space-x-reverse' : ''}`}>
        {Array.from({ length: 4 }, (_, index) => (
          <Star
            key={index}
            className={`h-3 w-3 ${
              index < stars ? 'text-blue-500 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className={`bg-white p-8 shadow-lg rounded-lg ${isRTL ? 'text-right' : 'text-left'}`} dir={langConfig.direction}>
      <div className="max-w-4xl mx-auto">
        {/* Resume Quality Metrics */}
        {showMetrics && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2" />
              Resume Quality Metrics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <div className="text-lg font-bold text-blue-600">{metrics.completenessScore}%</div>
                <div className="text-xs text-gray-600">Completeness</div>
              </div>
              <div className="bg-white p-3 rounded-lg border border-green-100">
                <div className="text-lg font-bold text-green-600">{metrics.experienceYears}+</div>
                <div className="text-xs text-gray-600">Years Experience</div>
              </div>
              <div className="bg-white p-3 rounded-lg border border-purple-100">
                <div className="text-lg font-bold text-purple-600">{metrics.skillsCount}</div>
                <div className="text-xs text-gray-600">Skills Listed</div>
              </div>
              <div className="bg-white p-3 rounded-lg border border-orange-100">
                <div className="text-lg font-bold text-orange-600">{metrics.educationLevel}</div>
                <div className="text-xs text-gray-600">Education Level</div>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="border-b-2 border-blue-200 pb-6 mb-6 bg-gradient-to-r from-blue-50 to-white p-4 rounded-lg">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            {personalInfo.fullName || 'Ism Familiya'}
          </h1>
          
          <div className={`flex flex-wrap gap-6 text-sm text-gray-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {personalInfo.email && (
              <div className={`flex items-center bg-white px-3 py-1 rounded-full border border-gray-200 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Mail className={`h-4 w-4 text-blue-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {personalInfo.email}
              </div>
            )}
            {personalInfo.phone && (
              <div className={`flex items-center bg-white px-3 py-1 rounded-full border border-gray-200 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Phone className={`h-4 w-4 text-green-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {personalInfo.phone}
              </div>
            )}
            {personalInfo.address && (
              <div className={`flex items-center bg-white px-3 py-1 rounded-full border border-gray-200 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <MapPin className={`h-4 w-4 text-red-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {personalInfo.address}
              </div>
            )}
          </div>
        </div>

        {/* Professional Summary */}
        {personalInfo.summary && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Award className={`h-5 w-5 text-blue-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {translate('sections.professionalSummary', detectedLanguage)}
            </h2>
            <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-blue-500">
              <p className="text-gray-700 leading-relaxed text-justify">{personalInfo.summary}</p>
            </div>
          </div>
        )}

        {/* Experience */}
        {experiences.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className={`h-5 w-5 text-green-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {translate('sections.workExperience', detectedLanguage)}
            </h2>
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id} className={`bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow`}>
                  <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <CheckCircle className={`h-4 w-4 text-green-500 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {exp.position}
                    </h3>
                    <div className={`flex items-center text-sm text-gray-600 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <Calendar className={`h-4 w-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                      {formatDate(exp.startDate, detectedLanguage)} - {exp.current ? translate('time.present', detectedLanguage) : formatDate(exp.endDate, detectedLanguage)}
                    </div>
                  </div>
                  <div className={`flex items-center text-blue-600 font-semibold mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span>{exp.company}</span>
                    {exp.location && (
                      <>
                        <span className="mx-2 text-gray-400">•</span>
                        <span className="text-gray-600">{exp.location}</span>
                      </>
                    )}
                  </div>
                  {exp.description && (
                    <div className="bg-gray-50 p-3 rounded border-l-2 border-blue-200">
                      <p className="text-gray-700 text-sm leading-relaxed">{exp.description}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Award className={`h-5 w-5 text-purple-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {translate('sections.education', detectedLanguage)}
            </h2>
            <div className="space-y-3">
              {education.map((edu) => (
                <div key={edu.id} className={`bg-white p-4 rounded-lg border border-gray-200 shadow-sm`}>
                  <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
                    <h3 className="text-lg font-semibold text-gray-900">{edu.degree}</h3>
                    <div className={`flex items-center text-sm text-gray-600 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <Calendar className={`h-4 w-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                      {formatDate(edu.graduationDate, detectedLanguage)}
                    </div>
                  </div>
                  <div className={`flex items-center text-purple-600 font-semibold mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span>{edu.institution}</span>
                    {edu.location && (
                      <>
                        <span className="mx-2 text-gray-400">•</span>
                        <span className="text-gray-600">{edu.location}</span>
                      </>
                    )}
                  </div>
                  {edu.gpa && (
                    <div className="bg-purple-50 px-3 py-1 rounded-full inline-block">
                      <span className="text-sm font-medium text-purple-700">GPA: {edu.gpa}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Star className={`h-5 w-5 text-yellow-600 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {translate('sections.skills', detectedLanguage)}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {skills.map((skill) => (
                <div key={skill.id} className={`flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg border border-gray-200 hover:shadow-md transition-shadow ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span className="font-semibold text-gray-900">{skill.name}</span>
                  <div className="flex flex-col items-end">
                    {renderStars(skill.level)}
                    <span className="text-xs text-gray-600 mt-1">{skill.level}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Professional Footer */}
        <div className="mt-8 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            {translate('sections.professionalSummary', detectedLanguage)} • {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}