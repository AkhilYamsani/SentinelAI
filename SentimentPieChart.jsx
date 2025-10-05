import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { TrendingUp } from "lucide-react";

export default function SentimentPieChart({ comments }) {
  const sentimentCounts = {
    positive: comments.filter(c => c.sentiment === "positive").length,
    neutral: comments.filter(c => c.sentiment === "neutral" || !c.sentiment).length,
    negative: comments.filter(c => c.sentiment === "negative").length
  };

  const data = [
    { name: "Positive", value: sentimentCounts.positive, color: "#10b981" },
    { name: "Neutral", value: sentimentCounts.neutral, color: "#f59e0b" },
    { name: "Negative", value: sentimentCounts.negative, color: "#ef4444" }
  ].filter(item => item.value > 0);

  const total = sentimentCounts.positive + sentimentCounts.neutral + sentimentCounts.negative;

  return (
    <Card className="shadow-lg border-slate-200">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          Sentiment Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        {total === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No comments to display
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-600">{sentimentCounts.positive}</div>
                <div className="text-xs text-green-700 font-medium mt-1">Positive</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-600">{sentimentCounts.neutral}</div>
                <div className="text-xs text-orange-700 font-medium mt-1">Neutral</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="text-2xl font-bold text-red-600">{sentimentCounts.negative}</div>
                <div className="text-xs text-red-700 font-medium mt-1">Negative</div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}