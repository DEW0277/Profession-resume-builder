export const extractPosition = (jobPosting: string, lang: string): string => {
  const positionPatterns = {
    uz: [
      /(frontend|backend|full[\s-]?stack|mobile|web)?\s*(dasturchi|muhandis|dizayner|menejer|tahlilchi)/i,
      /(react|vue|angular|node|python|java|php)\s*(dasturchi|developer)/i,
    ],
    en: [
      /(frontend|backend|full[\s-]?stack|mobile|web|software|senior|junior|lead)?\s*(developer|engineer|designer|manager|analyst|programmer)/i,
      /(react|vue|angular|node|python|java|php)\s*(developer|engineer)/i,
    ],
    ru: [
      /(frontend|backend|full[\s-]?stack|mobile|web)?\s*(разработчик|инженер|дизайнер|менеджер|аналитик|программист)/i,
      /(react|vue|angular|node|python|java|php)\s*(разработчик|программист)/i,
    ],
  };
  const patterns =
    positionPatterns[lang as keyof typeof positionPatterns] ||
    positionPatterns.en;
  for (const pattern of patterns) {
    const match = jobPosting.match(pattern);
    if (match) {
      return match[0].trim();
    }
  }
  return getDefaultPosition(lang);
};

export const getDefaultPosition = (lang: string): string => {
  const defaults = {
    uz: 'IT mutaxassis',
    en: 'IT Specialist',
    ru: 'IT специалист',
    tr: 'IT Uzmanı',
    ar: 'أخصائي تكنولوجيا المعلومات',
    de: 'IT-Spezialist',
    fr: 'Spécialiste IT',
  };
  return defaults[lang as keyof typeof defaults] || defaults.en;
};
