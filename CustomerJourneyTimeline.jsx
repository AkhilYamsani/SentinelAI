import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Timeline, TimelineItem, TimelineContent, TimelineDot, TimelineConnector } from "@/components/ui/timeline";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { MessageCircle, CheckCircle, AlertTriangle, Clock } from "lucide-react";

export default function CustomerJourneyTimeline({ comments }) {
  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case "positive":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "negative":
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <MessageCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const sortedComments = [...comments].sort(
    (a, b) => new Date(a.created_date) - new Date(b.created_date)
  );

  return (
    <Card className="shadow-xl border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <Clock className="w-5 h-5 text-white" />
          </div>
          Customer Journey
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <Timeline>
          {sortedComments.map((comment, index) => (
            <TimelineItem key={comment.id}>
              <TimelineDot
                className={`${
                  comment.sentiment === "positive"
                    ? "bg-green-100 border-green-500"
                    : comment.sentiment === "negative"
                    ? "bg-red-100 border-red-500"
                    : "bg-blue-100 border-blue-500"
                } border-2`}
              >
                {getSentimentIcon(comment.sentiment)}
              </TimelineDot>
              {index < sortedComments.length - 1 && <TimelineConnector />}
              <TimelineContent>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="mb-6 p-4 rounded-xl bg-white border-2 border-slate-200 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">{comment.user_alias}</p>
                      <Badge
                        variant="outline"
                        className={`${
                          comment.sentiment === "positive"
                            ? "text-green-600 border-green-300"
                            : comment.sentiment === "negative"
                            ? "text-red-600 border-red-300"
                            : "text-blue-600 border-blue-300"
                        }`}
                      >
                        {comment.sentiment || "neutral"}
                      </Badge>
                    </div>
                    <span className="text-xs text-slate-500">
                      {format(new Date(comment.created_date), "MMM d, yyyy HH:mm")}
                    </span>
                  </div>
                  <p className="text-slate-700 text-sm mb-3 leading-relaxed">
                    {comment.comment_text}
                  </p>
                  {comment.support_response && (
                    <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <p className="text-xs font-medium text-slate-600">Support Response:</p>
                      <p className="text-sm text-slate-800">{comment.support_response}</p>
                      {comment.response_time_seconds && (
                        <p className="text-xs text-slate-500 mt-1">
                          Response time: {comment.response_time_seconds}s
                        </p>
                      )}
                    </div>
                  )}
                  <div className="flex gap-2 mt-3">
                    {comment.status && (
                      <Badge
                        variant="secondary"
                        className={`${
                          comment.status === "Resolved"
                            ? "bg-green-100 text-green-800"
                            : comment.status === "Escalated"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {comment.status}
                      </Badge>
                    )}
                    {comment.category && (
                      <Badge variant="outline" className="text-xs">
                        {comment.category}
                      </Badge>
                    )}
                  </div>
                </motion.div>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </CardContent>
    </Card>
  );
}