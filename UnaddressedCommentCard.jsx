import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User, Sparkles, Loader2, Zap } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function UnaddressedCommentCard({ comment, onGenerateResponse, index }) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    await onGenerateResponse(comment);
    setIsGenerating(false);
  };

  // Default to neutral if sentiment is not set
  const sentiment = comment.sentiment || "neutral";

  const sentimentConfig = {
    positive: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-500',
      badgeBg: 'bg-green-100 text-green-800 border-green-200',
      userBg: 'bg-green-100',
      userIcon: 'text-green-600',
      label: 'Positive',
      textBg: 'bg-green-50/50'
    },
    neutral: {
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-500',
      badgeBg: 'bg-orange-100 text-orange-800 border-orange-200',
      userBg: 'bg-orange-100',
      userIcon: 'text-orange-600',
      label: 'Neutral',
      textBg: 'bg-orange-50/50'
    },
    negative: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-500',
      badgeBg: 'bg-red-100 text-red-800 border-red-200',
      userBg: 'bg-red-100',
      userIcon: 'text-red-600',
      label: 'Negative - Priority',
      textBg: 'bg-red-50/50'
    }
  };

  const config = sentimentConfig[sentiment] || sentimentConfig.neutral;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className={`border-l-4 ${config.borderColor} shadow-lg hover:shadow-xl transition-all duration-200 ${config.bgColor}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${config.userBg}`}>
                <User className={`w-6 h-6 ${config.userIcon}`} />
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-lg">{comment.user_alias}</p>
                <p className="text-sm text-slate-500">
                  {format(new Date(comment.created_date), "MMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
            </div>
            <Badge className={`${config.badgeBg} border font-medium`}>
              {sentiment === "negative" && <Zap className="w-3 h-3 mr-1" />}
              {config.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={`p-4 ${config.textBg} rounded-lg border border-slate-200`}>
            <p className="text-slate-700 leading-relaxed">{comment.comment_text}</p>
          </div>
          
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-lg shadow-purple-500/30 transition-all duration-200"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating AI Response...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate & Send AI Response
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}