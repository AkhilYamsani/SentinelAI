import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, Star, Zap, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function AgentLeaderboard({ comments }) {
  // Calculate agent performance
  const agentStats = {};
  
  comments.forEach(comment => {
    const agent = comment.assigned_to || comment.created_by || "AI Auto-Response";
    if (!agentStats[agent]) {
      agentStats[agent] = {
        resolved: 0,
        totalTime: 0,
        negative: 0,
        positive: 0,
        neutral: 0,
        autoResponses: 0
      };
    }
    
    if (comment.status === "Resolved") {
      agentStats[agent].resolved++;
      agentStats[agent].totalTime += comment.response_time_seconds || 0;
      
      if (comment.sentiment === "negative") agentStats[agent].negative++;
      if (comment.sentiment === "positive") agentStats[agent].positive++;
      if (comment.sentiment === "neutral") agentStats[agent].neutral++;
      if (comment.auto_responded) agentStats[agent].autoResponses++;
    }
  });

  // Calculate scores
  const leaderboard = Object.entries(agentStats)
    .map(([agent, stats]) => {
      const avgTime = stats.resolved > 0 ? Math.round(stats.totalTime / stats.resolved) : 0;
      const score = (
        stats.resolved * 10 + // Base points for resolutions
        stats.positive * 5 +   // Bonus for positive sentiment
        Math.max(0, 50 - avgTime / 2) + // Bonus for fast response
        stats.autoResponses * 3 // Bonus for using automation
      );
      
      return {
        agent,
        stats,
        avgTime,
        score: Math.round(score)
      };
    })
    .sort((a, b) => b.score - a.score);

  const getBadge = (index) => {
    if (index === 0) return { icon: Trophy, color: "from-amber-400 to-amber-500", text: "🥇 Champion" };
    if (index === 1) return { icon: Medal, color: "from-slate-400 to-slate-500", text: "🥈 Expert" };
    if (index === 2) return { icon: Award, color: "from-orange-400 to-orange-500", text: "🥉 Pro" };
    return { icon: Star, color: "from-purple-400 to-purple-500", text: "⭐ Rising Star" };
  };

  const getAchievements = (stats) => {
    const achievements = [];
    if (stats.resolved >= 10) achievements.push({ icon: Target, label: "10+ Resolved", color: "blue" });
    if (stats.positive > stats.negative) achievements.push({ icon: Zap, label: "Positive Impact", color: "green" });
    if (stats.autoResponses >= 5) achievements.push({ icon: Zap, label: "Automation Pro", color: "purple" });
    return achievements;
  };

  return (
    <Card className="shadow-xl border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          Agent Leaderboard
        </CardTitle>
        <p className="text-sm text-slate-600 mt-1">Top performers this period</p>
      </CardHeader>
      <CardContent className="p-6">
        {leaderboard.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Trophy className="w-16 h-16 mx-auto text-slate-300 mb-3" />
            <p>No agent activity yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {leaderboard.slice(0, 5).map((agent, index) => {
              const badge = getBadge(index);
              const BadgeIcon = badge.icon;
              const achievements = getAchievements(agent.stats);
              
              return (
                <motion.div
                  key={agent.agent}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative rounded-xl p-5 border-2 transition-all duration-300 hover:shadow-lg ${
                    index === 0 ? 'bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-300' :
                    index === 1 ? 'bg-gradient-to-br from-slate-50 to-slate-100/50 border-slate-300' :
                    index === 2 ? 'bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-300' :
                    'bg-white border-slate-200'
                  }`}
                >
                  {/* Rank Badge */}
                  <div className="absolute -top-3 -left-3">
                    <div className={`w-14 h-14 bg-gradient-to-br ${badge.color} rounded-full flex items-center justify-center shadow-xl border-4 border-white`}>
                      <BadgeIcon className="w-7 h-7 text-white" />
                    </div>
                  </div>

                  <div className="ml-14">
                    {/* Agent Info */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">
                          {agent.agent === "AI Auto-Response" ? "🤖 AI System" : agent.agent.split('@')[0]}
                        </h3>
                        <Badge className="mt-1" variant="secondary">{badge.text}</Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-purple-600">{agent.score}</div>
                        <div className="text-xs text-slate-500">points</div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      <div className="text-center p-2 bg-white/80 rounded-lg">
                        <div className="text-lg font-bold text-slate-900">{agent.stats.resolved}</div>
                        <div className="text-xs text-slate-500">Resolved</div>
                      </div>
                      <div className="text-center p-2 bg-white/80 rounded-lg">
                        <div className="text-lg font-bold text-blue-600">{agent.avgTime}s</div>
                        <div className="text-xs text-slate-500">Avg Time</div>
                      </div>
                      <div className="text-center p-2 bg-white/80 rounded-lg">
                        <div className="text-lg font-bold text-green-600">{agent.stats.positive}</div>
                        <div className="text-xs text-slate-500">Positive</div>
                      </div>
                      <div className="text-center p-2 bg-white/80 rounded-lg">
                        <div className="text-lg font-bold text-red-600">{agent.stats.negative}</div>
                        <div className="text-xs text-slate-500">Negative</div>
                      </div>
                    </div>

                    {/* Achievements */}
                    {achievements.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {achievements.map((achievement, i) => {
                          const AchIcon = achievement.icon;
                          return (
                            <Badge
                              key={i}
                              variant="outline"
                              className={`text-xs bg-${achievement.color}-50 text-${achievement.color}-700 border-${achievement.color}-200`}
                            >
                              <AchIcon className="w-3 h-3 mr-1" />
                              {achievement.label}
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}