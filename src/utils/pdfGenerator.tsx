import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
import { ResumeData } from '../types/resume';
import { saveAs } from 'file-saver';
import { detectLanguage, translate, formatDate, supportedLanguages } from './languageDetector';

const createStyles = (language: string, direction: 'ltr' | 'rtl' = 'ltr') => StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    paddingTop: 40,
    paddingBottom: 60,
    paddingHorizontal: 40,
    backgroundColor: '#ffffff',
    direction: direction,
  },
  metricsSection: {
    marginBottom: 15,
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 4,
    border: 1,
    borderColor: '#e2e8f0',
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  metricItem: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 4,
    border: 1,
    borderColor: '#e2e8f0',
    minWidth: '22%',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 8,
    color: '#64748b',
  },
  header: {
    marginBottom: 20,
    backgroundColor: '#f8fafc',
    paddingBottom: 15,
    paddingHorizontal: 15,
    borderRadius: 4,
    border: 1,
    borderColor: '#e2e8f0',
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1e293b',
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  contactInfo: {
    flexDirection: direction === 'rtl' ? 'row-reverse' : 'row',
    flexWrap: 'wrap',
    gap: 10,
    fontSize: 10,
  },
  contactItem: {
    flexDirection: direction === 'rtl' ? 'row-reverse' : 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    border: 1,
    borderColor: '#e2e8f0',
  },
  contactText: {
    color: '#475569',
    fontSize: 9,
  },
  contactIcon: {
    marginRight: direction === 'rtl' ? 0 : 4,
    marginLeft: direction === 'rtl' ? 4 : 0,
    color: '#3b82f6',
  },
  summarySection: {
    marginBottom: 20,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 4,
    borderLeft: 3,
    borderLeftColor: '#3b82f6',
  },
  sectionHeader: {
    flexDirection: direction === 'rtl' ? 'row-reverse' : 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionIcon: {
    marginRight: direction === 'rtl' ? 0 : 6,
    marginLeft: direction === 'rtl' ? 6 : 0,
    color: '#3b82f6',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1e293b',
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  summary: {
    fontSize: 10,
    lineHeight: 1.5,
    color: '#475569',
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  experienceItem: {
    marginBottom: 15,
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 4,
    border: 1,
    borderColor: '#e2e8f0',
  },
  jobTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 2,
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  company: {
    fontSize: 11,
    color: '#3b82f6',
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  dateLocation: {
    fontSize: 9,
    color: '#64748b',
    marginBottom: 6,
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  description: {
    fontSize: 9,
    lineHeight: 1.4,
    color: '#475569',
    backgroundColor: '#f8fafc',
    padding: 8,
    borderRadius: 4,
    borderLeft: 2,
    borderLeftColor: '#3b82f6',
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  educationItem: {
    marginBottom: 12,
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 4,
    border: 1,
    borderColor: '#e2e8f0',
  },
  degree: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 2,
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  institution: {
    fontSize: 10,
    color: '#7c3aed',
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: direction === 'rtl' ? 'right' : 'left',
  },
  gpaContainer: {
    backgroundColor: '#f3e8ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  gpaText: {
    fontSize: 8,
    color: '#7c3aed',
    fontWeight: 'bold',
  },
  skillsGrid: {
    flexDirection: direction === 'rtl' ? 'row-reverse' : 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillItem: {
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 4,
    border: 1,
    borderColor: '#e2e8f0',
    minWidth: '30%',
    flexDirection: direction === 'rtl' ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skillName: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  skillLevel: {
    fontSize: 7,
    color: '#64748b',
    marginTop: 2,
  },
  skillStars: {
    flexDirection: 'row',
    gap: 1,
  },
  star: {
    width: 4,
    height: 4,
    backgroundColor: '#3b82f6',
    borderRadius: 2,
  },
  starEmpty: {
    width: 4,
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
  },
  footer: {
    marginTop: 20,
    paddingTop: 10,
    borderTop: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 8,
    color: '#9ca3af',
  },
});

const ResumePDF = ({ data, detectedLanguage, showMetrics = true }: { data: ResumeData; detectedLanguage: string; showMetrics?: boolean }) => {
  const { personalInfo, experiences, education, skills } = data;
  
  // Til konfiguratsiyasini olish
  const langConfig = supportedLanguages.find(lang => lang.code === detectedLanguage) || supportedLanguages[0];
  const styles = createStyles(detectedLanguage, langConfig.direction);

  // Resume metrics calculation
  const calculateResumeMetrics = () => {
    const totalExperience = experiences.reduce((total, exp) => {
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

  const metrics = showMetrics ? calculateResumeMetrics() : null;

  // Yulduzchalar render qilish funksiyasi
  const renderStars = (level: string) => {
    const levels = { 'Boshlang\'ich': 1, 'O\'rta': 2, 'Yuqori': 3, 'Ekspert': 4 };
    const stars = levels[level as keyof typeof levels] || 2;
    
    return (
      <View style={styles.skillStars}>
        {Array.from({ length: 4 }, (_, index) => (
          <View
            key={index}
            style={index < stars ? styles.star : styles.starEmpty}
          />
        ))}
      </View>
    );
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Resume Quality Metrics */}
        {metrics && (
          <View style={styles.metricsSection}>
            <Text style={[styles.sectionTitle, { fontSize: 10, marginBottom: 6 }]}>
              📊 Resume Quality Metrics
            </Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>{metrics.completenessScore}%</Text>
                <Text style={styles.metricLabel}>Completeness</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: '#059669' }]}>{metrics.experienceYears}+</Text>
                <Text style={styles.metricLabel}>Years Exp.</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: '#7c3aed' }]}>{metrics.skillsCount}</Text>
                <Text style={styles.metricLabel}>Skills</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: '#ea580c' }]}>{metrics.educationLevel}</Text>
                <Text style={styles.metricLabel}>Education</Text>
              </View>
            </View>
          </View>
        )}

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>
            {personalInfo.fullName || 'Ism Familiya'}
          </Text>
          <View style={styles.contactInfo}>
            {personalInfo.email && (
              <View style={styles.contactItem}>
                <Text style={styles.contactIcon}>📧</Text>
                <Text style={styles.contactText}>{personalInfo.email}</Text>
              </View>
            )}
            {personalInfo.phone && (
              <View style={styles.contactItem}>
                <Text style={styles.contactIcon}>📞</Text>
                <Text style={styles.contactText}>{personalInfo.phone}</Text>
              </View>
            )}
            {personalInfo.address && (
              <View style={styles.contactItem}>
                <Text style={styles.contactIcon}>📍</Text>
                <Text style={styles.contactText}>{personalInfo.address}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Professional Summary */}
        {personalInfo.summary && (
          <View style={styles.summarySection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>🏆</Text>
              <Text style={styles.sectionTitle}>
                {translate('sections.professionalSummary', detectedLanguage)}
              </Text>
            </View>
            <Text style={styles.summary}>{personalInfo.summary}</Text>
          </View>
        )}

        {/* Experience */}
        {experiences.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>💼</Text>
              <Text style={styles.sectionTitle}>
                {translate('sections.workExperience', detectedLanguage)}
              </Text>
            </View>
            {experiences.map((exp) => (
              <View key={exp.id} style={styles.experienceItem}>
                <Text style={styles.jobTitle}>✅ {exp.position}</Text>
                <Text style={styles.company}>{exp.company}</Text>
                <Text style={styles.dateLocation}>
                  📅 {formatDate(exp.startDate, detectedLanguage)} - {exp.current ? translate('time.present', detectedLanguage) : formatDate(exp.endDate, detectedLanguage)}
                  {exp.location && ` • ${exp.location}`}
                </Text>
                {exp.description && (
                  <View style={styles.description}>
                    <Text style={[styles.description, { backgroundColor: 'transparent', padding: 0, borderLeft: 0 }]}>{exp.description}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {education.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>🎓</Text>
              <Text style={styles.sectionTitle}>
                {translate('sections.education', detectedLanguage)}
              </Text>
            </View>
            {education.map((edu) => (
              <View key={edu.id} style={styles.educationItem}>
                <Text style={styles.degree}>{edu.degree}</Text>
                <Text style={styles.institution}>{edu.institution}</Text>
                <Text style={styles.dateLocation}>
                  🎓 {formatDate(edu.graduationDate, detectedLanguage)}
                  {edu.location && ` • ${edu.location}`}
                </Text>
                {edu.gpa && (
                  <View style={styles.gpaContainer}>
                    <Text style={styles.gpaText}>GPA: {edu.gpa}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>⭐</Text>
              <Text style={styles.sectionTitle}>
                {translate('sections.skills', detectedLanguage)}
              </Text>
            </View>
            <View style={styles.skillsGrid}>
              {skills.map((skill) => (
                <View key={skill.id} style={styles.skillItem}>
                  <View>
                    <Text style={styles.skillName}>{skill.name}</Text>
                    <Text style={styles.skillLevel}>{skill.level}</Text>
                  </View>
                  <View>
                    {renderStars(skill.level)}
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Professional Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Professional Resume • {new Date().getFullYear()}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export const generatePDF = async (data: ResumeData, jobPosting?: string, showMetrics: boolean = true) => {
  try {
    // Ma'lumotlarni tekshirish
    if (!data.personalInfo.fullName.trim()) {
      alert('PDF yaratish uchun kamida to\'liq ism kiritilgan bo\'lishi kerak');
      return;
    }
    
    // Agar ish eloni mavjud bo'lsa, tilni aniqlash
    const detectedLanguage = jobPosting ? detectLanguage(jobPosting) : 'uz';
    
    const doc = <ResumePDF data={data} detectedLanguage={detectedLanguage} showMetrics={showMetrics} />;
    const asPdf = pdf(doc);
    const blob = await asPdf.toBlob();
    
    // Fayl nomini tilga mos ravishda yaratish
    const fileNames = {
      uz: 'Resume_CV',
      en: 'Resume_CV',
      ru: 'Резюме_CV',
      tr: 'Özgeçmiş_CV',
      ar: 'السيرة_الذاتية_CV',
      de: 'Lebenslauf_CV',
      fr: 'CV_Resume'
    };
    
    const baseName = fileNames[detectedLanguage as keyof typeof fileNames] || fileNames.en;
    const fileName = `${data.personalInfo.fullName.trim() || baseName}_${new Date().toISOString().split('T')[0]}.pdf`;
    
    saveAs(blob, fileName);
  } catch (error) {
    console.error('PDF generation failed:', error);
    alert('PDF yaratishda xatolik yuz berdi. Iltimos, qaytadan urinib ko\'ring.');
  }
};