import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, TrendingUp, TrendingDown } from "lucide-react";
import { motion } from "framer-motion";

export default function KeywordCloud({ comments }) {
  // Extract and count keywords from comments
  const extractKeywords = () => {
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'can', 'may', 'might', 'must', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her', 'its', 'our', 'their']);
    
    const wordCounts = {};
    const sentimentWords = { positive: {}, negative: {}, neutral: {} };
    
    comments.forEach(comment => {
      const words = comment.comment_text
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(word => word.length > 3 && !stopWords.has(word));
      
      const sentiment = comment.sentiment || 'neutral';
      
      words.forEach(word => {
        wordCounts[word] = (wordCounts[word] || 0) + 1;
        sentimentWords[sentiment][word] = (sentimentWords[sentiment][word] || 0) + 1;
      });
    });
    
    // Get top words overall
    const topWords = Object.entries(wordCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([word, count]) => ({
        word,
        count,
        positive: sentimentWords.positive[word] || 0,
        negative: sentimentWords.negative[word] || 0,
        neutral: sentimentWords.neutral[word] || 0
      }));
    
    return topWords;
  };

  const keywords = extractKeywords();
  const maxCount = Math.max(...keywords.map(k => k.count), 1);

  const getWordColor = (keyword) => {
    if (keyword.negative > keyword.positive && keyword.negative > keyword.neutral) {
      return "text-red-600 bg-red-50 border-red-200";
    } else if (keyword.positive > keyword.negative && keyword.positive > keyword.neutral) {
      return "text-green-600 bg-green-50 border-green-200";
    }
    return "text-orange-600 bg-orange-50 border-orange-200";
  };

  const getFontSize = (count) => {
    const ratio = count / maxCount;
    if (ratio > 0.7) return "text-3xl";
    if (ratio > 0.5) return "text-2xl";
    if (ratio > 0.3) return "text-xl";
    return "text-lg";
  };

  return (
    <Card className="shadow-xl border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          Keyword Cloud
        </CardTitle>
        <p className="text-sm text-slate-600 mt-1">Trending topics in customer feedback</p>
      </CardHeader>
      <CardContent className="p-6">
        {keywords.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No keywords to display yet
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 justify-center items-center min-h-[200px]">
            {keywords.map((keyword, index) => (
              <motion.div
                key={keyword.word}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="group relative"
              >
                <Badge
                  className={`${getFontSize(keyword.count)} ${getWordColor(keyword)} border-2 px-4 py-2 font-semibold cursor-pointer hover:scale-110 transition-transform shadow-sm`}
                >
                  {keyword.word}
                  <span className="ml-2 text-xs opacity-70">×{keyword.count}</span>
                </Badge>
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                  <div className="bg-slate-900 text-white text-xs rounded-lg py-2 px-3 shadow-xl whitespace-nowrap">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="w-3 h-3 text-green-400" />
                      <span>Positive: {keyword.positive}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingDown className="w-3 h-3 text-red-400" />
                      <span>Negative: {keyword.negative}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-orange-400" />
                      <span>Neutral: {keyword.neutral}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}