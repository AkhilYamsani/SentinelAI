import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, BarChart, Bar, LineChart, Line, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { PieChart as PieIcon, BarChart3, LineChart as LineIcon, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function InteractiveChart({ comments, chartType, onChartTypeChange }) {
  const sentimentCounts = {
    positive: comments.filter(c => c.sentiment === "positive").length,
    neutral: comments.filter(c => c.sentiment === "neutral" || !c.sentiment).length,
    negative: comments.filter(c => c.sentiment === "negative").length
  };

  const pieData = [
    { name: "Positive", value: sentimentCounts.positive, color: "#10b981" },
    { name: "Neutral", value: sentimentCounts.neutral, color: "#f59e0b" },
    { name: "Negative", value: sentimentCounts.negative, color: "#ef4444" }
  ].filter(item => item.value > 0);

  const barData = [
    { sentiment: "Positive", count: sentimentCounts.positive, fill: "#10b981" },
    { sentiment: "Neutral", count: sentimentCounts.neutral, fill: "#f59e0b" },
    { sentiment: "Negative", count: sentimentCounts.negative, fill: "#ef4444" }
  ];

  // Group comments by date for line chart
  const dateGroups = {};
  comments.forEach(comment => {
    const date = new Date(comment.created_date).toLocaleDateString();
    if (!dateGroups[date]) {
      dateGroups[date] = { positive: 0, neutral: 0, negative: 0 };
    }
    const sentiment = comment.sentiment || 'neutral';
    dateGroups[date][sentiment]++;
  });

  const lineData = Object.entries(dateGroups)
    .map(([date, counts]) => ({
      date,
      positive: counts.positive,
      neutral: counts.neutral,
      negative: counts.negative
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-7); // Last 7 days

  const chartTypes = [
    { type: "pie", icon: PieIcon, label: "Pie Chart" },
    { type: "donut", icon: PieIcon, label: "Donut Chart" },
    { type: "bar", icon: BarChart3, label: "Bar Chart" },
    { type: "line", icon: LineIcon, label: "Line Chart" }
  ];

  const renderChart = () => {
    switch (chartType) {
      case "pie":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );
      
      case "donut":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                innerRadius={60}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );
      
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <XAxis dataKey="sentiment" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" radius={[8, 8, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      
      case "line":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="neutral" stroke="#f59e0b" strokeWidth={2} />
              <Line type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth=2 />
            </LineChart>
          </ResponsiveContainer>
        );
      
      default:
        return null;
    }
  };

  return (
    <Card className="shadow-xl border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            Sentiment Analytics
          </CardTitle>
          <div className="flex gap-1">
            {chartTypes.map((ct) => (
              <Button
                key={ct.type}
                variant={chartType === ct.type ? "default" : "ghost"}
                size="icon"
                onClick={() => onChartTypeChange(ct.type)}
                className={chartType === ct.type ? "bg-purple-600 hover:bg-purple-700" : ""}
                title={ct.label}
              >
                <ct.icon className="w-4 h-4" />
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <motion.div
          key={chartType}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          {renderChart()}
        </motion.div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-200">
          <div className="text-center p-3 bg-green-50 rounded-lg border-2 border-green-200">
            <div className="text-2xl font-bold text-green-600">{sentimentCounts.positive}</div>
            <div className="text-xs text-green-700 font-medium mt-1">Positive</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg border-2 border-orange-200">
            <div className="text-2xl font-bold text-orange-600">{sentimentCounts.neutral}</div>
            <div className="text-xs text-orange-700 font-medium mt-1">Neutral</div>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg border-2 border-red-200">
            <div className="text-2xl font-bold text-red-600">{sentimentCounts.negative}</div>
            <div className="text-xs text-red-700 font-medium mt-1">Negative</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}