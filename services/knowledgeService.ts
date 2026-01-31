
import { OFFLINE_KNOWLEDGE_BASE } from '../constants';

export const knowledgeService = {
  // بحث بسيط يعتمد على الكلمات المفتاحية للعمل بدون إنترنت
  searchOffline(query: string): string | null {
    const keywords = query.toLowerCase().split(/\s+/).filter(k => k.length > 2);
    if (keywords.length === 0) return null;

    let bestMatch = { text: '', score: 0 };

    for (const entry of OFFLINE_KNOWLEDGE_BASE) {
      let score = 0;
      const contentLower = (entry.title + " " + entry.content).toLowerCase();
      
      keywords.forEach(keyword => {
        if (contentLower.includes(keyword)) score++;
      });

      if (score > bestMatch.score) {
        bestMatch = { text: `**${entry.title}**\n\n${entry.content}`, score: score };
      }
    }

    return bestMatch.score > 0 ? bestMatch.text : null;
  }
};
