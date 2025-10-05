import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, Zap } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

export default function EscalationList({ comments, onEscalate, escalationThresholdHours = 24 }) {
  const now = new Date();
  const thresholdMs = escalationThresholdHours * 60 * 60 * 1000;

  const urgentComments = comments
    .filter(c => c.status === "Unaddressed" && c.sentiment === "negative")
    .map(c => ({
      ...c,
      hoursOld: (now - new Date(c.created_date)) / (1000 * 60 * 60)
    }))
    .filter(c => c.hoursOld * 60 * 60 * 1000 > thresholdMs)
    .sort((a, b) => b.hoursOld - a.hoursOld);

  return (
    <Card className="shadow-xl border-2 border-red-500 bg-gradient-to-br from-red-50 to-white">
      <CardHeader className="border-b border-red-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg animate-pulse">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            Urgent Escalations
          </CardTitle>
          {urgentComments.length > 0 && (
            <Badge className="bg-red-500 text-white animate-pulse">
              {urgentComments.length} Critical
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 max-h-96 overflow-y-auto">
        {urgentComments.length === 0 ? (
          <div className="text-center py-8">
            <AlertTriangle className="w-12 h-12 mx-auto text-green-400 mb-3" />
            <p className="text-slate-600">No urgent escalations. Great job!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {urgentComments.map((comment, index) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl p-4 border-2 border-red-300 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <Zap className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{comment.user_alias}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className="bg-red-100 text-red-800 border-red-300">
                          {Math.floor(comment.hoursOld)}h overdue
                        </Badge>
                        {comment.category && (
                          <Badge variant="outline" className="text-xs">
                            {comment.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Clock className="w-5 h-5 text-red-500" />
                </div>
                
                <p className="text-slate-700 text-sm leading-relaxed mb-3 bg-red-50 p-3 rounded-lg">
                  {comment.comment_text}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {formatDistanceToNow(new Date(comment.created_date), { addSuffix: true })}
                  </span>
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white"
                    onClick={() => onEscalate(comment.id)}
                  >
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    Escalate Now
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}