import { ResumeData } from '../types/resume';
import { JobAnalysisSuggestions } from '../components/JobAnalysisForm';
import { detectLanguage } from './languageDetector';

// Kengaytirilgan IT ko'nikmalar va ularning sinonimlar
const skillsDatabase = {
  Frontend: ['React', 'Vue', 'Angular', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'SCSS', 'Sass', 'Less', 'Stylus', 'Tailwind', 'Bootstrap', 'Bulma', 'Foundation', 'Material-UI', 'Ant Design', 'Chakra UI', 'Semantic UI', 'Next.js', 'Nuxt.js', 'Gatsby', 'Svelte', 'SvelteKit', 'jQuery', 'Webpack', 'Vite', 'Parcel', 'Rollup', 'ESBuild', 'Babel', 'PostCSS', 'Styled Components', 'Emotion', 'JSS'],
  Backend: ['Node.js', 'Python', 'Java', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Scala', 'Kotlin', 'Express', 'Koa', 'Fastify', 'Django', 'Flask', 'FastAPI', 'Spring', 'Spring Boot', 'Laravel', 'Symfony', 'CodeIgniter', 'Rails', 'Sinatra', 'ASP.NET', 'ASP.NET Core', 'Nest.js', 'Gin', 'Echo', 'Fiber', 'Actix', 'Rocket', 'Warp'],
  Database: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'SQLite', 'Oracle', 'SQL Server', 'MariaDB', 'Cassandra', 'DynamoDB', 'CouchDB', 'Neo4j', 'InfluxDB', 'TimescaleDB', 'Firebase', 'Supabase', 'PlanetScale', 'Prisma', 'Sequelize', 'TypeORM', 'Mongoose', 'Knex', 'Drizzle', 'Hasura', 'GraphQL', 'Apollo'],
  DevOps: ['Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'DigitalOcean', 'Heroku', 'Vercel', 'Netlify', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'CircleCI', 'Travis CI', 'Terraform', 'Ansible', 'Chef', 'Puppet', 'Vagrant', 'Nginx', 'Apache', 'Linux', 'Ubuntu', 'CentOS', 'RHEL', 'Debian', 'Alpine'],
  Tools: ['Git', 'GitHub', 'GitLab', 'Bitbucket', 'Jira', 'Confluence', 'Trello', 'Asana', 'Notion', 'Slack', 'Discord', 'Teams', 'Zoom', 'Figma', 'Adobe XD', 'Sketch', 'InVision', 'Zeplin', 'Postman', 'Insomnia', 'Thunder Client', 'VS Code', 'IntelliJ', 'WebStorm', 'Sublime Text', 'Vim', 'Emacs'],
  Mobile: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Java', 'Objective-C', 'Xamarin', 'Ionic', 'Cordova', 'PhoneGap', 'NativeScript', 'Expo', 'Android Studio', 'Xcode', 'Unity', 'Unreal Engine'],
  Testing: ['Jest', 'Vitest', 'Cypress', 'Playwright', 'Selenium', 'Puppeteer', 'WebDriver', 'Mocha', 'Chai', 'Jasmine', 'Karma', 'Testing Library', 'Enzyme', 'Unit Testing', 'Integration Testing', 'E2E Testing', 'TDD', 'BDD', 'Cucumber', 'Storybook'],
  'AI/ML': ['TensorFlow', 'PyTorch', 'Keras', 'Scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Jupyter', 'OpenCV', 'NLTK', 'spaCy', 'Hugging Face', 'LangChain', 'OpenAI', 'ChatGPT', 'Machine Learning', 'Deep Learning', 'Neural Networks', 'Computer Vision', 'NLP', 'Data Science'],
  Blockchain: ['Solidity', 'Web3', 'Ethereum', 'Bitcoin', 'Smart Contracts', 'DeFi', 'NFT', 'Truffle', 'Hardhat', 'MetaMask', 'Polygon', 'Binance Smart Chain'],
  'Soft Skills': ['Jamoa bilan ishlash', 'Kommunikatsiya', 'Liderlik', 'Muammo yechish', 'Vaqtni boshqarish', 'Kreativlik', 'Analitik fikrlash', 'Adaptatsiya', 'Stress bilan ishlash', 'Prezentatsiya', 'Teamwork', 'Communication', 'Leadership', 'Problem Solving', 'Time Management', 'Creativity', 'Critical Thinking', 'Adaptability', 'Stress Management', 'Presentation'],
  Methodologies: ['Agile', 'Scrum', 'Kanban', 'Waterfall', 'DevOps', 'CI/CD', 'TDD', 'BDD', 'DDD', 'SOLID', 'Clean Code', 'Design Patterns', 'Microservices', 'Monolith', 'Serverless', 'JAMstack', 'REST API', 'GraphQL', 'gRPC', 'WebSocket', 'SSR', 'SPA', 'PWA'],
  Languages: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'C++', 'C', 'Swift', 'Kotlin', 'Dart', 'Scala', 'Clojure', 'Elixir', 'Haskell', 'F#', 'R', 'MATLAB', 'Perl', 'Lua', 'Assembly'],
  Security: ['OAuth', 'JWT', 'SSL/TLS', 'HTTPS', 'Encryption', 'Hashing', 'OWASP', 'Penetration Testing', 'Vulnerability Assessment', 'Firewall', 'VPN', 'Two-Factor Authentication', 'RBAC', 'CORS', 'XSS', 'CSRF', 'SQL Injection'],
  Performance: ['Caching', 'CDN', 'Load Balancing', 'Database Optimization', 'Code Splitting', 'Lazy Loading', 'Minification', 'Compression', 'Image Optimization', 'Memory Management', 'Profiling', 'Monitoring']
};

// Kengaytirilgan til-specific kalit so'zlar
const languageSpecificKeywords = {
  uz: {
    positions: ['dasturchi', 'muhandis', 'dizayner', 'menejer', 'tahlilchi', 'mutaxassis', 'rahbar', 'koordinator', 'konsultant'],
    levels: ['boshlang\'ich', 'o\'rta', 'yuqori', 'katta', 'bosh', 'yetakchi', 'senior', 'junior', 'middle'],
    skills: ['ko\'nikma', 'malaka', 'tajriba', 'bilim', 'qobiliyat', 'mahorat'],
    requirements: ['talab', 'shart', 'zarurat', 'kerak', 'lozim', 'muhim'],
    benefits: ['imtiyoz', 'nafaqa', 'bonus', 'mukofot', 'to\'lov', 'maosh', 'ish haqi']
  },
  en: {
    positions: ['developer', 'engineer', 'designer', 'manager', 'analyst', 'specialist', 'lead', 'coordinator', 'consultant', 'architect', 'director'],
    levels: ['junior', 'senior', 'lead', 'principal', 'staff', 'entry', 'mid', 'experienced', 'expert'],
    skills: ['skill', 'experience', 'knowledge', 'ability', 'expertise', 'proficiency', 'competency'],
    requirements: ['requirement', 'must', 'should', 'need', 'essential', 'mandatory', 'preferred'],
    benefits: ['benefit', 'salary', 'compensation', 'bonus', 'equity', 'stock', 'insurance', 'vacation', 'remote']
  },
  ru: {
    positions: ['разработчик', 'инженер', 'дизайнер', 'менеджер', 'аналитик', 'специалист', 'ведущий', 'координатор', 'консультант'],
    levels: ['младший', 'средний', 'старший', 'ведущий', 'главный', 'начальный', 'опытный'],
    skills: ['навык', 'опыт', 'знание', 'умение', 'компетенция', 'квалификация'],
    requirements: ['требование', 'необходимо', 'нужно', 'обязательно', 'желательно', 'важно'],
    benefits: ['льгота', 'зарплата', 'бонус', 'премия', 'компенсация', 'страховка']
  }
};

// Kontekst-aware kalit so'z aniqlash
const contextualKeywordExtraction = (text: string, language: string): string[] => {
  const keywords = new Set<string>();
  const cleanText = text.toLowerCase();
  
  // Til-specific kalit so'zlar
  const langKeywords = languageSpecificKeywords[language as keyof typeof languageSpecificKeywords] || languageSpecificKeywords.en;
  
  // Barcha kategoriyalardan kalit so'zlarni tekshirish
  Object.values(skillsDatabase).flat().forEach(skill => {
    const skillLower = skill.toLowerCase();
    if (cleanText.includes(skillLower)) {
      keywords.add(skill);
    }
  });
  
  // Til-specific kalit so'zlarni qo'shish
  Object.values(langKeywords).flat().forEach(keyword => {
    if (cleanText.includes(keyword.toLowerCase())) {
      keywords.add(keyword);
    }
  });
  
  // N-gram tahlili (2-3 so'zli birikmalar)
  const words = cleanText.split(/\s+/);
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    const trigram = i < words.length - 2 ? `${words[i]} ${words[i + 1]} ${words[i + 2]}` : '';
    
    // Texnologiya birikmalari
    if (bigram.includes('react native') || bigram.includes('node.js') || bigram.includes('machine learning')) {
      keywords.add(bigram);
    }
    
    if (trigram && (trigram.includes('full stack developer') || trigram.includes('software development engineer'))) {
      keywords.add(trigram);
    }
  }
  
  // Regex pattern matching
  const patterns = [
    /(\w+)\s*(?:developer|engineer|designer|manager|analyst)/gi,
    /(?:experience|tajriba|опыт)\s+(?:with|in|bilan|в)\s+(\w+)/gi,
    /(?:knowledge|bilim|знание)\s+(?:of|in|ning|в)\s+(\w+)/gi,
    /(?:skilled|malakali|опытный)\s+(?:in|with|da|в)\s+(\w+)/gi,
    /(\d+)\+?\s*(?:years?|yil|лет)\s+(?:experience|tajriba|опыт)/gi
  ];
  
  patterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      if (match[1] && match[1].length > 2) {
        keywords.add(match[1].toLowerCase());
      }
    });
  });
  
  return Array.from(keywords);
};

// Kalit so'zlar ekstraktori
const extractKeywords = (text: string, language?: string): string[] => {
  const detectedLang = language || detectLanguage(text);
  const keywords = new Set<string>();
  const cleanText = text.toLowerCase();
  
  // Kontekst-aware kalit so'z aniqlash
  const contextualKeywords = contextualKeywordExtraction(text, detectedLang);
  contextualKeywords.forEach(keyword => keywords.add(keyword));
  
  return Array.from(keywords);
};

// Kengaytirilgan ATS uchun kalit so'z zichligi hisoblagichi
const calculateKeywordDensity = (text: string, keywords: string[]): Record<string, number> => {
  const density: Record<string, number> = {};
  const words = text.toLowerCase().split(/\s+/);
  const totalWords = words.length;

  keywords.forEach(keyword => {
    const keywordLower = keyword.toLowerCase();
    // Aniq mos kelish va qisman mos kelishni hisobga olish
    const exactMatches = words.filter(word => word === keywordLower).length;
    const partialMatches = words.filter(word => word.includes(keywordLower) && word !== keywordLower).length;
    const count = exactMatches + (partialMatches * 0.5); // Qisman mos kelish kamroq ball
    density[keyword] = totalWords > 0 ? (count / totalWords) * 100 : 0;
  });

  return density;
};

// Sentiment va ohang tahlili
const analyzeSentiment = (text: string): { score: number; tone: string } => {
  const positiveWords = ['excellent', 'great', 'amazing', 'outstanding', 'exceptional', 'ajoyib', 'zo\'r', 'mukammal', 'отличный', 'превосходный'];
  const negativeWords = ['difficult', 'challenging', 'hard', 'complex', 'qiyin', 'murakkab', 'сложный', 'трудный'];
  const professionalWords = ['professional', 'experienced', 'skilled', 'qualified', 'professional', 'tajribali', 'malakali', 'профессиональный', 'опытный'];
  
  const words = text.toLowerCase().split(/\s+/);
  let positiveCount = 0;
  let negativeCount = 0;
  let professionalCount = 0;
  
  words.forEach(word => {
    if (positiveWords.some(pw => word.includes(pw))) positiveCount++;
    if (negativeWords.some(nw => word.includes(nw))) negativeCount++;
    if (professionalWords.some(prw => word.includes(prw))) professionalCount++;
  });
  
  const score = (positiveCount + professionalCount - negativeCount) / words.length * 100;
  let tone = 'neutral';
  
  if (score > 2) tone = 'positive';
  else if (score < -1) tone = 'negative';
  if (professionalCount > 2) tone = 'professional';
  
  return { score: Math.max(0, Math.min(100, score * 10)), tone };
};

// Kompaniya va lavozim aniqlash
const extractCompanyAndPosition = (text: string, language: string): { company?: string; position?: string; location?: string } => {
  const result: { company?: string; position?: string; location?: string } = {};
  
  // Kompaniya aniqlash
  const companyPatterns = [
    /(?:company|kompaniya|компания)[:\s]+([^\n\r.,!?]+)/i,
    /(?:at|da|в)\s+([A-Z][a-zA-Z\s&]+(?:Inc|LLC|Ltd|Corp|GmbH|OOO)?)/,
    /([A-Z][a-zA-Z\s&]+(?:Inc|LLC|Ltd|Corp|GmbH|OOO))/
  ];
  
  for (const pattern of companyPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      result.company = match[1].trim();
      break;
    }
  }
  
  // Lavozim aniqlash
  const positionPatterns = [
    /(senior|junior|lead|principal)?\s*(frontend|backend|full[\s-]?stack|mobile|web|software|data)?\s*(developer|engineer|designer|manager|analyst)/i,
    /(dasturchi|muhandis|dizayner|menejer|tahlilchi|mutaxassis)/i,
    /(разработчик|инженер|дизайнер|менеджер|аналитик|специалист)/i
  ];
  
  for (const pattern of positionPatterns) {
    const match = text.match(pattern);
    if (match) {
      result.position = match[0].trim();
      break;
    }
  }
  
  // Joylashuv aniqlash
  const locationPatterns = [
    /(?:location|joylashuv|местоположение)[:\s]+([^\n\r.,!?]+)/i,
    /(Toshkent|Samarqand|Buxoro|Andijon|Namangan|Farg\'ona|Nukus|Qarshi|Termiz|Guliston)/i,
    /(Moscow|London|New York|Berlin|Paris|Istanbul|Dubai|Singapore)/i
  ];
  
  for (const pattern of locationPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      result.location = match[1].trim();
      break;
    }
  }
  
  return result;
};

// Maosh va imtiyozlar tahlili
const analyzeSalaryAndBenefits = (text: string): { salary?: string; benefits: string[]; workType?: string } => {
  const result: { salary?: string; benefits: string[]; workType?: string } = { benefits: [] };
  
  // Maosh aniqlash
  const salaryPatterns = [
    /\$(\d+(?:,\d{3})*(?:\.\d{2})?)\s*-?\s*\$?(\d+(?:,\d{3})*(?:\.\d{2})?)?/g,
    /(\d+(?:\.\d+)?)\s*(?:mln|million|млн)?\s*(?:so'm|сум|som)/gi,
    /(\d+(?:,\d{3})*)\s*(?:USD|EUR|RUB)/gi
  ];
  
  for (const pattern of salaryPatterns) {
    const match = text.match(pattern);
    if (match) {
      result.salary = match[0];
      break;
    }
  }
  
  // Imtiyozlar aniqlash
  const benefitKeywords = [
    'health insurance', 'dental', 'vision', 'retirement', '401k', 'vacation', 'pto',
    'remote work', 'flexible hours', 'gym membership', 'education budget',
    'sog\'liq sug\'urtasi', 'ta\'til', 'masofaviy ish', 'moslashuvchan vaqt',
    'страховка', 'отпуск', 'удаленная работа', 'гибкий график'
  ];
  
  benefitKeywords.forEach(benefit => {
    if (text.toLowerCase().includes(benefit.toLowerCase())) {
      result.benefits.push(benefit);
    }
  });
  
  // Ish turi aniqlash
  if (text.toLowerCase().includes('remote') || text.toLowerCase().includes('masofaviy') || text.toLowerCase().includes('удаленно')) {
    result.workType = 'remote';
  } else if (text.toLowerCase().includes('hybrid') || text.toLowerCase().includes('gibrid') || text.toLowerCase().includes('гибрид')) {
    result.workType = 'hybrid';
  } else if (text.toLowerCase().includes('on-site') || text.toLowerCase().includes('ofisda') || text.toLowerCase().includes('в офисе')) {
    result.workType = 'on-site';
  }
  
  return result;
};

// ATS optimizatsiya tavsiyalari
const generateATSRecommendations = (
  jobKeywords: string[], 
  resumeKeywords: string[],
  resumeText: string,
  language: string
): string[] => {
  const recommendations: string[] = [];
  const missingKeywords = jobKeywords.filter(keyword => 
    !resumeKeywords.some(resumeKeyword => 
      resumeKeyword.toLowerCase().includes(keyword.toLowerCase())
    )
  );

  // Etishmayotgan kalit so'zlar
  if (missingKeywords.length > 0) {
    const message = language === 'en' ? 
      `Add these keywords for ATS: ${missingKeywords.slice(0, 5).join(', ')}` :
      language === 'ru' ?
      `Добавьте эти ключевые слова для ATS: ${missingKeywords.slice(0, 5).join(', ')}` :
      `ATS uchun quyidagi kalit so'zlarni qo'shing: ${missingKeywords.slice(0, 5).join(', ')}`;
    recommendations.push(message);
  }

  // Kalit so'z zichligi
  const density = calculateKeywordDensity(resumeText, jobKeywords);
  const lowDensityKeywords = Object.entries(density)
    .filter(([_, value]) => value < 1)
    .map(([keyword, _]) => keyword);

  if (lowDensityKeywords.length > 0) {
    const message = language === 'en' ? 
      `Use these keywords more frequently: ${lowDensityKeywords.slice(0, 3).join(', ')}` :
      language === 'ru' ?
      `Чаще используйте эти ключевые слова: ${lowDensityKeywords.slice(0, 3).join(', ')}` :
      `Quyidagi kalit so'zlarni ko'proq ishlating: ${lowDensityKeywords.slice(0, 3).join(', ')}`;
    recommendations.push(message);
  }

  // Resume uzunligi
  const wordCount = resumeText.split(/\s+/).length;
  if (wordCount < 300) {
    const message = language === 'en' ? 
      'Resume is too short - should be 300-500 words minimum' :
      language === 'ru' ?
      'Резюме слишком короткое - должно быть минимум 300-500 слов' :
      'Resume juda qisqa - kamida 300-500 so\'z bo\'lishi kerak';
    recommendations.push(message);
  } else if (wordCount > 800) {
    const message = language === 'en' ? 
      'Resume is too long - should be 600-800 words' :
      language === 'ru' ?
      'Резюме слишком длинное - должно быть 600-800 слов' :
      'Resume juda uzun - 600-800 so\'z oralig\'ida bo\'lishi yaxshi';
    recommendations.push(message);
  }

  // Formatga oid tavsiyalar (til bo'yicha)
  if (language === 'en') {
    recommendations.push('Repeat keywords in each section');
    recommendations.push('Support skills with numbers and results');
    recommendations.push('Use action verbs (created, developed, managed)');
  } else if (language === 'ru') {
    recommendations.push('Повторяйте ключевые слова в каждом разделе');
    recommendations.push('Подтверждайте навыки цифрами и результатами');
    recommendations.push('Используйте глаголы действия (создал, разработал, управлял)');
  } else {
    recommendations.push('Har bir bo\'limda kalit so\'zlarni takrorlang');
    recommendations.push('Raqamlar va natijalar bilan ko\'nikmalaringizni tasdiqlang');
    recommendations.push('Faol fe\'l shakllaridan foydalaning (yaratdim, rivojlantirdim, boshqardim)');
  }

  return recommendations;
};

// Raqobatchilik tahlili
const analyzeCompetitiveness = (
  userSkills: string[],
  jobKeywords: string[]
): { score: number; analysis: string[] } => {
  const matchingSkills = userSkills.filter(skill =>
    jobKeywords.some(keyword => 
      skill.toLowerCase().includes(keyword.toLowerCase()) ||
      keyword.toLowerCase().includes(skill.toLowerCase())
    )
  );

  const score = jobKeywords.length > 0 ? (matchingSkills.length / jobKeywords.length) * 100 : 0;
  const analysis: string[] = [];

  if (score >= 80) {
    analysis.push('🟢 Juda yaxshi mos kelish! Siz bu ish uchun ideal nomzod ko\'rinasiz');
    analysis.push('💡 Cover letter\'da o\'zingizning eng kuchli tomonlaringizni ta\'kidlang');
  } else if (score >= 60) {
    analysis.push('🟡 Yaxshi mos kelish. Ba\'zi qo\'shimcha ko\'nikmalar kerak bo\'lishi mumkin');
    analysis.push('📚 Etishmayotgan ko\'nikmalarni o\'rganishni boshlang');
  } else if (score >= 40) {
    analysis.push('🟠 O\'rtacha mos kelish. Ko\'proq tayyorgarlik kerak');
    analysis.push('🎯 Asosiy kalit so\'zlarni resume\'ga qo\'shing');
  } else {
    analysis.push('🔴 Kam mos kelish. Bu lavozim uchun qo\'shimcha tayyorgarlik kerak');
    analysis.push('📖 Yangi ko\'nikmalar o\'rganish va tajriba to\'plash tavsiya etiladi');
  }

  return { score: Math.round(score), analysis };
};

// Salary range tahlili
const analyzeSalaryExpectation = (jobPosting: string): { min?: number; max?: number; currency: string; advice: string[] } => {
  const text = jobPosting.toLowerCase();
  const advice: string[] = [];
  
  // O'zbek so'm
  const uzsPattern = /(\d+(?:\.\d+)?)\s*(?:mln|million|млн)?\s*(?:so'm|сум|som)/gi;
  const uzsMatches = [...text.matchAll(uzsPattern)];
  
  // Dollar
  const usdPattern = /\$(\d+(?:,\d{3})*(?:\.\d{2})?)/g;
  const usdMatches = [...text.matchAll(usdPattern)];
  
  if (uzsMatches.length > 0) {
    const amounts = uzsMatches.map(match => parseFloat(match[1]));
    advice.push(`Maosh: ${Math.min(...amounts)}-${Math.max(...amounts)} mln so'm`);
    advice.push('O\'zbekiston bozori uchun raqobatbardosh narx');
    return { min: Math.min(...amounts), max: Math.max(...amounts), currency: 'UZS', advice };
  }
  
  if (usdMatches.length > 0) {
    const amounts = usdMatches.map(match => parseFloat(match[1].replace(',', '')));
    advice.push(`Salary: $${Math.min(...amounts)}-$${Math.max(...amounts)}`);
    advice.push('Global market uchun competitive price');
    return { min: Math.min(...amounts), max: Math.max(...amounts), currency: 'USD', advice };
  }

  advice.push('Maosh ko\'rsatilmagan - suhbat davomida muhokama qiling');
  advice.push('O\'z ko\'nikmalaringizga mos narx taklif qiling');
  
  return { currency: 'UZS', advice };
};

export const analyzeJobPosting = async (
  jobPosting: string, 
  currentData: ResumeData
): Promise<JobAnalysisSuggestions> => {
  const text = jobPosting.toLowerCase();
  const detectedLanguage = detectLanguage(jobPosting);
  
  // Kalit so'zlarni aniqlash
  const jobKeywords = extractKeywords(jobPosting, detectedLanguage);
  
  // Foydalanuvchining mavjud ko'nikmalarini olish
  const userSkills = currentData.skills.map(skill => skill.name);
  const resumeText = `
    ${currentData.personalInfo.summary}
    ${currentData.experiences.map(exp => `${exp.position} ${exp.description}`).join(' ')}
    ${userSkills.join(' ')}
  `;
  
  // Qo'shimcha tahlillar
  const sentiment = analyzeSentiment(jobPosting);
  const companyInfo = extractCompanyAndPosition(jobPosting, detectedLanguage);
  const salaryInfo = analyzeSalaryAndBenefits(jobPosting);
  const atsRecommendations = generateATSRecommendations(jobKeywords, userSkills, resumeText, detectedLanguage);
  
  // Etishmayotgan kalit so'zlarni aniqlash
  const missingKeywords = jobKeywords.filter(
    keyword => !userSkills.some(userSkill => 
      userSkill.toLowerCase().includes(keyword.toLowerCase()) || 
      keyword.toLowerCase().includes(userSkill.toLowerCase())
    )
  );

  // Mos keladigan kalit so'zlarni aniqlash
  const matchingKeywords = jobKeywords.filter(
    keyword => userSkills.some(userSkill => 
      userSkill.toLowerCase().includes(keyword.toLowerCase()) ||
      keyword.toLowerCase().includes(userSkill.toLowerCase())
    )
  );

  // Tajriba talabini aniqlash
  const experiencePatterns = [
    /(\d+)\+?\s*(?:yil|year|лет|سنة|jahr|année)/i,
    /(\d+)\+?\s*(?:years?|yil)/i,
    /minimum\s*(\d+)/i,
    /kamida\s*(\d+)/i
  ];
  
  let requiredExperience = 0;
  for (const pattern of experiencePatterns) {
    const match = text.match(pattern);
    if (match) {
      requiredExperience = parseInt(match[1]);
      break;
    }
  }

  // Professional xulosa yaratish (kalit so'zlar bilan)
  const recommendedSummary = generateOptimizedSummary(jobKeywords, requiredExperience, currentData);

  // ATS optimizatsiya tavsiyalari
  const enhancedATSRecommendations = generateATSRecommendations(jobKeywords, userSkills, resumeText, detectedLanguage);
  
  // Raqobatchilik tahlili
  const competitiveness = analyzeCompetitiveness(userSkills, jobKeywords);
  
  // Soha bo'yicha maslahatlar
  const industryInsights = generateAdvancedIndustryInsights(jobKeywords, text, competitiveness.score, detectedLanguage, companyInfo, salaryInfo, sentiment);

  return {
    suggestedSkills: jobKeywords.slice(0, 12),
    keywordMatches: matchingKeywords,
    recommendedSummary,
    missingSkills: missingKeywords.slice(0, 10),
    industryInsights: [
      ...industryInsights,
      ...enhancedATSRecommendations.slice(0, 3),
      `🎯 Raqobatchilik darajasi: ${competitiveness.score}%`,
      ...competitiveness.analysis.slice(0, 2),
      ...(salaryInfo.salary ? [`💰 Maosh: ${salaryInfo.salary}`] : []),
      ...(salaryInfo.workType ? [`🏢 Ish turi: ${salaryInfo.workType}`] : []),
      ...(companyInfo.company ? [`🏢 Kompaniya: ${companyInfo.company}`] : []),
      ...(companyInfo.location ? [`📍 Joylashuv: ${companyInfo.location}`] : [])
    ]
  };
};

// Kengaytirilgan optimizatsiya qilingan xulosa yaratish
const generateOptimizedSummary = (
  keywords: string[], 
  requiredExperience: number, 
  currentData: ResumeData,
  language: string = 'uz'
): string => {
  const topKeywords = keywords.slice(0, 6);
  const userExperience = calculateUserExperience(currentData.experiences);
  
  const experienceYears = Math.max(requiredExperience, userExperience);
  
  // Til bo'yicha shablon
  const templates = {
    uz: {
      experience: `${experienceYears}+ yillik tajribaga ega`,
      position: 'IT Specialist',
      skills: 'texnologiyalarida chuqur tajribaga egaman',
      agile: 'Agile/Scrum metodologiyalarida ishlash tajribasi bor',
      cloud: 'Cloud platformalar bilan ishlash ko\'nikmalari mavjud',
      fullstack: 'Full-stack JavaScript development bo\'yicha keng tajriba',
      practices: 'Zamonaviy dasturlash amaliyotlari, kod sifatini ta\'minlash va jamoa bilan samarali hamkorlik qilish bo\'yicha kuchli ko\'nikmalarga egaman',
      learning: 'Doimiy o\'rganish va professional rivojlanishga intilaman, yangi texnologiyalarni tez o\'zlashtirishga qodirman'
    },
    en: {
      experience: `${experienceYears}+ years of experience`,
      position: 'IT Specialist',
      skills: 'with deep expertise in technologies',
      agile: 'Experience working with Agile/Scrum methodologies',
      cloud: 'Proficient in cloud platforms',
      fullstack: 'Extensive experience in full-stack JavaScript development',
      practices: 'Strong skills in modern development practices, code quality assurance, and effective team collaboration',
      learning: 'Committed to continuous learning and professional development, quick to adapt to new technologies'
    },
    ru: {
      experience: `${experienceYears}+ лет опыта`,
      position: 'IT специалист',
      skills: 'с глубокой экспертизой в технологиях',
      agile: 'Опыт работы с методологиями Agile/Scrum',
      cloud: 'Навыки работы с облачными платформами',
      fullstack: 'Обширный опыт в full-stack JavaScript разработке',
      practices: 'Сильные навыки в современных практиках разработки, обеспечении качества кода и эффективном сотрудничестве в команде',
      learning: 'Стремлюсь к постоянному обучению и профессиональному развитию, быстро адаптируюсь к новым технологиям'
    }
  };
  
  const template = templates[language as keyof typeof templates] || templates.uz;
  let summary = `${template.experience} `;
  
  // Lavozimni kalit so'zlar asosida aniqlash
  if (topKeywords.some(k => ['React', 'Vue', 'Angular', 'Frontend'].some(tech => k.includes(tech)))) {
    summary += language === 'en' ? 'Frontend Developer' : language === 'ru' ? 'Frontend разработчик' : 'Frontend Developer';
  } else if (topKeywords.some(k => ['Node.js', 'Python', 'Java', 'Backend'].some(tech => k.includes(tech)))) {
    summary += language === 'en' ? 'Backend Developer' : language === 'ru' ? 'Backend разработчик' : 'Backend Developer';
  } else if (topKeywords.some(k => ['Full Stack', 'MERN', 'MEAN'].some(tech => k.includes(tech)))) {
    summary += language === 'en' ? 'Full Stack Developer' : language === 'ru' ? 'Full Stack разработчик' : 'Full Stack Developer';
  } else if (topKeywords.some(k => ['DevOps', 'AWS', 'Docker', 'Kubernetes'].some(tech => k.includes(tech)))) {
    summary += language === 'en' ? 'DevOps Engineer' : language === 'ru' ? 'DevOps инженер' : 'DevOps Engineer';
  } else if (topKeywords.some(k => ['UI', 'UX', 'Design', 'Figma'].some(tech => k.includes(tech)))) {
    summary += language === 'en' ? 'UI/UX Designer' : language === 'ru' ? 'UI/UX дизайнер' : 'UI/UX Designer';
  } else {
    summary += template.position;
  }
  
  summary += ` ${template.skills.replace('technologies', topKeywords.slice(0, 4).join(', '))}. `;
  
  // Kalit so'zlarni tabiiy ravishda qo'shish
  if (topKeywords.includes('Agile') || topKeywords.includes('Scrum')) {
    summary += `${template.agile}. `;
  }
  
  if (topKeywords.some(k => ['AWS', 'Azure', 'GCP'].includes(k))) {
    summary += `${template.cloud}. `;
  }
  
  if (topKeywords.includes('React') && topKeywords.includes('Node.js')) {
    summary += `${template.fullstack}. `;
  }
  
  summary += `${template.practices}. `;
  summary += `${template.learning}.`;

  return summary;
};

const calculateUserExperience = (experiences: any[]): number => {
  if (experiences.length === 0) return 0;
  
  let totalMonths = 0;
  experiences.forEach(exp => {
    const start = new Date(exp.startDate);
    const end = exp.current ? new Date() : new Date(exp.endDate);
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    totalMonths += Math.max(0, months);
  });
  
  return Math.floor(totalMonths / 12);
};

const generateAdvancedIndustryInsights = (
  keywords: string[], 
  jobText: string, 
  competitiveScore: number, 
  language: string,
  companyInfo: any,
  salaryInfo: any,
  sentiment: any
): string[] => {
  const insights: string[] = [];

  // Texnologiya stackiga qarab maslahatlar
  if (keywords.some(k => ['React', 'Vue', 'Angular'].includes(k))) {
    const message = language === 'en' ? 
      '🎨 Frontend: Highlight component-based architecture and state management experience' :
      language === 'ru' ?
      '🎨 Frontend: Подчеркните опыт компонентной архитектуры и управления состоянием' :
      '🎨 Frontend: Component-based architecture va state management tajribasini ta\'kidlang';
    insights.push(message);
  }

  if (keywords.some(k => ['Node.js', 'Python', 'Java'].includes(k))) {
    const message = language === 'en' ? 
      '⚙️ Backend: Highlight RESTful API, microservices and database optimization experience' :
      language === 'ru' ?
      '⚙️ Backend: Подчеркните опыт RESTful API, микросервисов и оптимизации баз данных' :
      '⚙️ Backend: RESTful API, microservices va database optimization tajribasini yozing';
    insights.push(message);
  }

  if (keywords.some(k => ['AWS', 'Docker', 'Kubernetes'].includes(k))) {
    const message = language === 'en' ? 
      '☁️ DevOps: Showcase CI/CD pipeline and infrastructure as code experience' :
      language === 'ru' ?
      '☁️ DevOps: Покажите опыт CI/CD pipeline и инфраструктуры как кода' :
      '☁️ DevOps: CI/CD pipeline va infrastructure as code tajribasini ko\'rsating';
    insights.push(message);
  }

  // Kompaniya turiga qarab
  if (jobText.includes('startup') || jobText.includes('стартап') || jobText.includes('startap')) {
    const message = language === 'en' ? 
      '🚀 Startup environment: Emphasize rapid development and multi-tasking abilities' :
      language === 'ru' ?
      '🚀 Стартап среда: Подчеркните способности к быстрой разработке и многозадачности' :
      '🚀 Startup muhiti: Tez rivojlanish va ko\'p vazifali ishlash qobiliyatingizni ta\'kidlang';
    insights.push(message);
  }

  if (jobText.includes('enterprise') || jobText.includes('корпоратив')) {
    const message = language === 'en' ? 
      '🏢 Enterprise: Showcase large-scale systems and team collaboration experience' :
      language === 'ru' ?
      '🏢 Enterprise: Покажите опыт крупномасштабных систем и командной работы' :
      '🏢 Enterprise: Large-scale systems va team collaboration tajribasini ko\'rsating';
    insights.push(message);
  }

  // Raqobatchilik darajasiga qarab
  if (competitiveScore >= 80) {
    const message = language === 'en' ? 
      '💪 High match: Emphasize your unique value proposition' :
      language === 'ru' ?
      '💪 Высокое соответствие: Подчеркните ваше уникальное ценностное предложение' :
      '💪 Yuqori mos kelish: O\'zingizning unique value proposition\'ingizni ta\'kidlang';
    insights.push(message);
  } else if (competitiveScore < 60) {
    const message = language === 'en' ? 
      '📈 Develop skills: Take online courses and get certifications' :
      language === 'ru' ?
      '📈 Развивайте навыки: Проходите онлайн курсы и получайте сертификаты' :
      '📈 Ko\'nikmalarni rivojlantiring: Online kurslar va sertifikatlar oling';
    insights.push(message);
  }

  // Ish turi bo'yicha
  if (salaryInfo.workType === 'remote') {
    const message = language === 'en' ? 
      '🌐 Remote work: Highlight communication tools and self-management skills' :
      language === 'ru' ?
      '🌐 Удаленная работа: Подчеркните навыки коммуникации и самоуправления' :
      '🌐 Remote work: Communication tools va self-management ko\'nikmalaringizni yozing';
    insights.push(message);
  }
  
  // Sentiment bo'yicha
  if (sentiment.tone === 'professional' && sentiment.score > 70) {
    const message = language === 'en' ? 
      '🎯 Professional tone detected: Match the company\'s professional standards' :
      language === 'ru' ?
      '🎯 Обнаружен профессиональный тон: Соответствуйте профессиональным стандартам компании' :
      '🎯 Professional ohang aniqlandi: Kompaniya professional standartlariga mos keling';
    insights.push(message);
  }

  return insights.slice(0, 6);
};