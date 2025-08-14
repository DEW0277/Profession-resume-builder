export const extractCompanyName = (
  jobPosting: string,
  lang: string
): string => {
  const companyPatterns = {
    uz: [/kompaniya[:\s]*([^\n\r.,!?]+)/i, /tashkilot[:\s]*([^\n\r.,!?]+)/i],
    en: [
      /company[:\s]*([^\n\r.,!?]+)/i,
      /organization[:\s]*([^\n\r.,!?]+)/i,
      /at\s+([A-Z][a-zA-Z\s&]+)/,
    ],
    ru: [/компания[:\s]*([^\n\r.,!?]+)/i, /организация[:\s]*([^\n\r.,!?]+)/i],
    tr: [/şirket[:\s]*([^\n\r.,!?]+)/i, /firma[:\s]*([^\n\r.,!?]+)/i],
    ar: [/شركة[:\s]*([^\n\r.,!?]+)/i, /مؤسسة[:\s]*([^\n\r.,!?]+)/i],
    de: [/unternehmen[:\s]*([^\n\r.,!?]+)/i, /firma[:\s]*([^\n\r.,!?]+)/i],
    fr: [/entreprise[:\s]*([^\n\r.,!?]+)/i, /société[:\s]*([^\n\r.,!?]+)/i],
  };
  const patterns =
    companyPatterns[lang as keyof typeof companyPatterns] || companyPatterns.en;
  for (const pattern of patterns) {
    const match = jobPosting.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return getDefaultCompanyName(lang);
};

export const getDefaultCompanyName = (lang: string): string => {
  const defaults = {
    uz: 'Hurmatli ish beruvchi',
    en: 'Dear Hiring Manager',
    ru: 'Уважаемый работодатель',
    tr: 'Sayın İşveren',
    ar: 'صاحب العمل المحترم',
    de: 'Sehr geehrte Damen und Herren',
    fr: 'Cher employeur',
  };
  return defaults[lang as keyof typeof defaults] || defaults.en;
};
