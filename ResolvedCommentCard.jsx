import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, CheckCircle2, Zap, Clock } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function ResolvedCommentCard({ comment, index }) {
  // Default to neutral if sentiment is not set
  const sentiment = comment.sentiment || "neutral";

  const sentimentConfig = {
    positive: {
      bgColor: 'bg-gradient-to-br from-emerald-50 to-green-50',
      borderColor: 'border-emerald-400',
      badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      userBg: 'bg-emerald-100',
      userIcon: 'text-emerald-700',
      label: 'Positive',
      textColor: 'text-slate-900',
      subTextColor: 'text-slate-600',
      responseBg: 'bg-emerald-50/50'
    },
    neutral: {
      bgColor: 'bg-gradient-to-br from-amber-50 to-orange-50',
      borderColor: 'border-amber-400',
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
      userBg: 'bg-amber-100',
      userIcon: 'text-amber-700',
      label: 'Neutral',
      textColor: 'text-slate-900',
      subTextColor: 'text-slate-600',
      responseBg: 'bg-amber-50/50'
    },
    negative: {
      bgColor: 'bg-gradient-to-br from-red-50 to-rose-50',
      borderColor: 'border-red-400',
      badgeBg: 'bg-red-100 text-red-800 border-red-300',
      userBg: 'bg-red-100',
      userIcon: 'text-red-700',
      label: 'Negative',
      textColor: 'text-slate-900',
      subTextColor: 'text-slate-600',
      responseBg: 'bg-red-50/50'
    }
  };

  const config = sentimentConfig[sentiment] || sentimentConfig.neutral;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className={`border-2 shadow-lg ${config.bgColor} ${config.borderColor}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${config.userBg}`}>
                <User className={`w-6 h-6 ${config.userIcon}`} />
              </div>
              <div>
                <p className={`font-semibold text-lg ${config.textColor}`}>{comment.user_alias}</p>
                <p className={`text-sm ${config.subTextColor}`}>
                  {format(new Date(comment.created_date), "MMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <Badge className={`${config.badgeBg} border font-medium`}>
                {config.label}
              </Badge>
              {comment.status === "Resolved" && (
                <Badge variant="secondary" className="bg-indigo-100 text-indigo-800 border-indigo-300 border font-medium">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Resolved
                </Badge>
              )}
              {comment.status === "Escalated" && (
                <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-300 border font-medium">
                  Escalated
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={`p-4 ${config.responseBg} rounded-lg border border-slate-200`}>
            <p className={`${config.textColor} leading-relaxed font-medium`}>{comment.comment_text}</p>
          </div>
          
          {comment.support_response && (
            <div className="pt-4 border-t border-slate-300">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-indigo-700" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <p className="text-xs font-bold text-indigo-700 uppercase tracking-wide">Support Response</p>
                    {comment.auto_responded && (
                      <Badge variant="outline" className="text-xs border-purple-300 text-purple-700 bg-purple-50 font-medium">
                        <Zap className="w-3 h-3 mr-1" />
                        Auto
                      </Badge>
                    )}
                    {comment.response_time_seconds && (
                      <Badge variant="outline" className="text-xs border-slate-300 text-slate-700 bg-slate-50 font-medium">
                        <Clock className="w-3 h-3 mr-1" />
                        {comment.response_time_seconds}s
                      </Badge>
                    )}
                  </div>
                  <p className={`${config.textColor} text-sm leading-relaxed bg-indigo-50 p-3 rounded-lg border border-indigo-200`}>
                    {comment.support_response}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}