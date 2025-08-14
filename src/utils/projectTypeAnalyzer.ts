export const analyzeProjectType = (
  jobPosting: string,
  lang: string
): string => {
  const text = jobPosting.toLowerCase();
  const patterns = {
    web: [
      'website',
      'web',
      'frontend',
      'backend',
      'sayt',
      'veb',
      'сайт',
      'веб',
    ],
    mobile: [
      'mobile',
      'app',
      'android',
      'ios',
      'mobil',
      'ilova',
      'мобильное',
      'приложение',
    ],
    design: [
      'design',
      'ui',
      'ux',
      'graphic',
      'dizayn',
      'tasviriy',
      'дизайн',
      'графика',
    ],
    ecommerce: [
      'ecommerce',
      'shop',
      'store',
      'marketplace',
      "do'kon",
      'magazin',
      'магазин',
    ],
    api: [
      'api',
      'backend',
      'server',
      'database',
      'server',
      "ma'lumotlar",
      'сервер',
    ],
  };
  for (const [type, keywords] of Object.entries(patterns)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return type;
    }
  }
  return 'general';
};

export const analyzeServiceType = (
  serviceDescription: string,
  lang: string
): string => {
  return analyzeProjectType(serviceDescription, lang);
};
