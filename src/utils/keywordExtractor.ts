export const extractJobKeywords = (text: string): string[] => {
  const keywords = new Set<string>();
  const cleanText = text.toLowerCase();
  // Texnologiyalar
  const techKeywords = [
    'react',
    'vue',
    'angular',
    'javascript',
    'typescript',
    'node.js',
    'python',
    'java',
    'html',
    'css',
    'sass',
    'scss',
    'tailwind',
    'bootstrap',
    'figma',
    'adobe',
    'git',
    'github',
    'docker',
    'aws',
    'azure',
    'mongodb',
    'mysql',
    'postgresql',
    'express',
    'django',
    'flask',
    'spring',
    'laravel',
    'wordpress',
    'shopify',
    'mobile',
    'android',
    'ios',
    'flutter',
    'react native',
    'swift',
    'kotlin',
  ];
  // Soft skills
  const softSkills = [
    'communication',
    'teamwork',
    'leadership',
    'problem solving',
    'creative',
    'analytical',
    'detail oriented',
    'time management',
    'adaptable',
    'reliable',
    'kommunikatsiya',
    'jamoa',
    'liderlik',
    'muammo yechish',
    'kreativ',
    'tahliliy',
    'aniq',
    'vaqt boshqaruvi',
    'moslashuvchan',
    'ishonchli',
  ];
  // Metodologiyalar
  const methodologies = [
    'agile',
    'scrum',
    'kanban',
    'waterfall',
    'devops',
    'ci/cd',
    'tdd',
    'bdd',
  ];
  const allKeywords = [...techKeywords, ...softSkills, ...methodologies];
  allKeywords.forEach((keyword) => {
    if (cleanText.includes(keyword)) {
      keywords.add(keyword);
    }
  });
  // Qo'shimcha kalit so'zlarni regex bilan aniqlash
  const patterns = [
    /(\w+)\s*(?:developer|engineer|designer|manager|specialist)/gi,
    /(?:experience|tajriba)\s+(?:with|in|bilan)\s+(\w+)/gi,
    /(?:knowledge|bilim)\s+(?:of|in)\s+(\w+)/gi,
    /(?:skilled|malakali)\s+(?:in|with)\s+(\w+)/gi,
  ];
  patterns.forEach((pattern) => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach((match) => {
      if (match[1] && match[1].length > 2) {
        keywords.add(match[1].toLowerCase());
      }
    });
  });
  return Array.from(keywords);
};
