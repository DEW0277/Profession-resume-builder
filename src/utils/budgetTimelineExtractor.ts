export const extractBudget = (jobPosting: string): string => {
  const budgetPatterns = [
    /\$(\d+(?:,\d{3})*(?:\.\d{2})?)\s*-?\s*\$?(\d+(?:,\d{3})*(?:\.\d{2})?)?/g,
    /(\d+(?:\.\d+)?)\s*(?:mln|million|млн)?\s*(?:so'm|сум|som)/gi,
    /budget[:\s]*\$?(\d+(?:,\d{3})*)/i,
    /byudjet[:\s]*(\d+(?:\.\d+)?)\s*(?:mln|million)/i,
  ];
  for (const pattern of budgetPatterns) {
    const match = jobPosting.match(pattern);
    if (match) {
      return match[0];
    }
  }
  return '';
};

export const extractTimeline = (jobPosting: string): string => {
  const timelinePatterns = [
    /(\d+)\s*(?:days?|kun|дней?)/i,
    /(\d+)\s*(?:weeks?|hafta|недель?)/i,
    /(\d+)\s*(?:months?|oy|месяцев?)/i,
    /deadline[:\s]*([^\n\r.,!?]+)/i,
    /muddat[:\s]*([^\n\r.,!?]+)/i,
  ];
  for (const pattern of timelinePatterns) {
    const match = jobPosting.match(pattern);
    if (match) {
      return match[0];
    }
  }
  return '';
};
