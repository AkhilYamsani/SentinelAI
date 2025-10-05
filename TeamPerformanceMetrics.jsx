import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Clock, CheckCircle, TrendingUp, Award } from "lucide-react";
import { motion } from "framer-motion";

export default function TeamPerformanceMetrics({ comments }) {
  // Calculate metrics
  const resolvedComments = comments.filter(c => c.status === "Resolved");
  const totalComments = comments.length;
  const resolutionRate = totalComments > 0 ? ((resolvedComments.length / totalComments) * 100).toFixed(1) : 0;
  
  const avgResponseTime = resolvedComments.length > 0
    ? Math.round(resolvedComments.reduce((sum, c) => sum + (c.response_time_seconds || 0), 0) / resolvedComments.length)
    : 0;

  // Sentiment improvement calculation
  const resolvedWithSentiment = resolvedComments.filter(c => c.sentiment);
  const negativeResolved = resolvedWithSentiment.filter(c => c.sentiment === "negative").length;
  const positiveResolved = resolvedWithSentiment.filter(c => c.sentiment === "positive").length;
  const sentimentImprovement = resolvedWithSentiment.length > 0
    ? (((positiveResolved - negativeResolved) / resolvedWithSentiment.length) * 100).toFixed(1)
    : 0;

  // Agent performance
  const agentStats = {};
  resolvedComments.forEach(comment => {
    const agent = comment.assigned_to || comment.created_by || "Unassigned";
    if (!agentStats[agent]) {
      agentStats[agent] = {
        resolved: 0,
        totalTime: 0,
        negative: 0,
        positive: 0
      };
    }
    agentStats[agent].resolved++;
    agentStats[agent].totalTime += comment.response_time_seconds || 0;
    if (comment.sentiment === "negative") agentStats[agent].negative++;
    if (comment.sentiment === "positive") agentStats[agent].positive++;
  });

  const topAgents = Object.entries(agentStats)
    .map(([agent, stats]) => ({
      agent,
      resolved: stats.resolved,
      avgTime: Math.round(stats.totalTime / stats.resolved),
      score: stats.resolved * 10 - (stats.negative * 5) + (stats.positive * 3)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const metrics = [
    {
      label: "Resolution Rate",
      value: `${resolutionRate}%`,
      icon: CheckCircle,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-700"
    },
    {
      label: "Avg Response Time",
      value: `${avgResponseTime}s`,
      icon: Clock,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700"
    },
    {
      label: "Sentiment Impact",
      value: `${sentimentImprovement > 0 ? '+' : ''}${sentimentImprovement}%`,
      icon: TrendingUp,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700"
    },
    {
      label: "Active Agents",
      value: Object.keys(agentStats).length,
      icon: Users,
      color: "from-indigo-500 to-indigo-600",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-700"
    }
  ];

  return (
    <Card className="shadow-xl border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
            <Award className="w-5 h-5 text-white" />
          </div>
          Team Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {metrics.map((metric, index) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`${metric.bgColor} rounded-xl p-4 border-2 border-slate-200`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 bg-gradient-to-br ${metric.color} rounded-lg flex items-center justify-center shadow-lg`}>
                  <metric.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className={`text-3xl font-bold ${metric.textColor} mb-1`}>
                {metric.value}
              </div>
              <div className="text-xs font-medium text-slate-600">
                {metric.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Top Performers */}
        {topAgents.length > 0 && (
          <div>
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Top Performers
            </h3>
            <div className="space-y-2">
              {topAgents.map((agent, index) => (
                <motion.div
                  key={agent.agent}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-sm ${
                      index === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-500' :
                      index === 1 ? 'bg-gradient-to-br from-slate-400 to-slate-500' :
                      index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-500' :
                      'bg-gradient-to-br from-slate-300 to-slate-400'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">
                        {agent.agent.split('@')[0]}
                      </p>
                      <p className="text-xs text-slate-500">
                        {agent.resolved} resolved • {agent.avgTime}s avg
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600">
                      {agent.score}
                    </div>
                    <div className="text-xs text-slate-500">points</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}