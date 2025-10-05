import React, { useState, useEffect, useCallback } from "react";
import { Comment } from "@/entities/Comment";
import { DashboardAlert } from "@/entities/DashboardAlert";
import { User } from "@/entities/User";
import { InvokeLLM } from "@/integrations/Core";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

import UnaddressedCommentCard from "../components/dashboard/UnaddressedCommentCard";
import LiveAlertsPanel from "../components/dashboard/LiveAlertsPanel";
import KeywordCloud from "../components/dashboard/KeywordCloud";
import AdvancedFilters from "../components/dashboard/AdvancedFilters";
import InteractiveChart from "../components/dashboard/InteractiveChart";
import EscalationList from "../components/dashboard/EscalationList";

export default function SupportDashboard() {
  const navigate = useNavigate();
  const [allComments, setAllComments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [chartType, setChartType] = useState("pie");
  const [filters, setFilters] = useState({
    status: "all",
    sentiment: "all",
    category: "all",
    severity: "all",
    dateFrom: null,
    dateTo: null,
    search: ""
  });

  const checkForSentimentSpikes = useCallback(async (comments) => {
    const last24h = comments.filter(c => {
      const hoursDiff = (new Date() - new Date(c.created_date)) / (1000 * 60 * 60);
      return hoursDiff <= 24;
    });
    
    const negativeCount = last24h.filter(c => c.sentiment === "negative").length;
    const totalCount = last24h.length;
    
    if (totalCount > 0 && (negativeCount / totalCount) > 0.5) {
      const existingAlerts = await DashboardAlert.filter({
        alert_type: "sentiment_spike",
        dismissed_by: null
      });
      
      if (existingAlerts.length === 0) {
        await DashboardAlert.create({
          alert_type: "sentiment_spike",
          severity: "critical",
          title: "Negative Sentiment Spike Detected",
          message: `${negativeCount} out of ${totalCount} recent comments are negative (${Math.round(negativeCount/totalCount*100)}%)`,
        });
      }
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    const [comments, dashboardAlerts] = await Promise.all([
      Comment.list("-created_date"),
      DashboardAlert.list("-created_date")
    ]);
    setAllComments(comments);
    setAlerts(dashboardAlerts);
    
    await checkForSentimentSpikes(comments);
    
    setIsLoading(false);
  }, [checkForSentimentSpikes]);

  // Placeholder for loadUserLayout to ensure functionality.
  // In a real application, this would load user-specific layout preferences or data.
  const loadUserLayout = useCallback(async (userEmail) => {
    console.log(`Loading user layout for: ${userEmail}`);
    // Example: await UserPreferences.loadLayout(userEmail);
  }, []);

  useEffect(() => {
    const checkAuthAndLoadComments = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
        
        // If user doesn't have a role, redirect to Welcome to auto-assign
        if (!user.app_role) {
          navigate(createPageUrl("Welcome"));
          return;
        }
        
        // If user is not support, redirect to customer page
        if (user.app_role !== 'support') {
          navigate(createPageUrl("CustomerComments"));
          return;
        }
        
        setIsAuthenticated(true);
        await loadDashboardData();
        await loadUserLayout(user.email);
      } catch (error) {
        setIsAuthenticated(false);
        navigate(createPageUrl("Welcome"));
      }
    };
    
    checkAuthAndLoadComments();
  }, [navigate, loadDashboardData, loadUserLayout]);

  const handleGenerateResponse = async (comment) => {
    const commentCreatedAt = new Date(comment.created_date).getTime();
    const sentiment = comment.sentiment || "neutral";
    
    const promptSuffix = sentiment === "positive" 
      ? "Express gratitude and encourage continued engagement."
      : sentiment === "neutral"
      ? "Provide helpful information and offer assistance."
      : "Apologize sincerely and assure them their feedback will be addressed.";

    const aiResponse = await InvokeLLM({
      prompt: `You are a helpful and empathetic customer support representative. 

A customer has left the following ${sentiment.toUpperCase()} feedback: "${comment.comment_text}"

Write a professional, warm response that:
1. ${promptSuffix}
2. Acknowledges their specific concern or praise
3. Keeps the response concise (2-3 sentences maximum)

Do not include any subject lines, greetings, or signatures. Just the response text.`,
    });

    const responseTime = Math.round((Date.now() - commentCreatedAt) / 1000);

    await Comment.update(comment.id, {
      status: "Resolved",
      support_response: aiResponse,
      response_time_seconds: responseTime,
      auto_responded: false,
      sentiment: sentiment,
      resolved_date: new Date().toISOString(),
      assigned_to: currentUser.email
    });

    loadDashboardData();
  };

  const handleDismissAlert = async (alertId) => {
    await DashboardAlert.update(alertId, {
      dismissed_by: currentUser.email
    });
    loadDashboardData();
  };

  const handleSnoozeAlert = async (alertId) => {
    const snoozeUntil = new Date();
    snoozeUntil.setHours(snoozeUntil.getHours() + 1);
    await DashboardAlert.update(alertId, {
      snoozed_until: snoozeUntil.toISOString()
    });
    loadDashboardData();
  };

  const handleEscalate = async (commentId) => {
    await Comment.update(commentId, {
      status: "Escalated",
      severity: "Critical"
    });
    
    await DashboardAlert.create({
      alert_type: "escalation",
      severity: "critical",
      title: "Comment Escalated",
      message: "A negative comment has been escalated for immediate attention",
      related_comment_id: commentId
    });
    
    loadDashboardData();
  };

  const filteredComments = allComments.filter(comment => {
    if (filters.status !== "all" && comment.status !== filters.status) return false;
    if (filters.sentiment !== "all" && comment.sentiment !== filters.sentiment) return false;
    if (filters.category !== "all" && comment.category !== filters.category) return false;
    if (filters.severity !== "all" && comment.severity !== filters.severity) return false;
    if (filters.dateFrom && new Date(comment.created_date) < new Date(filters.dateFrom)) return false;
    if (filters.dateTo && new Date(comment.created_date) > new Date(filters.dateTo)) return false;
    if (filters.search && !comment.comment_text.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const unaddressedComments = filteredComments.filter(c => c.status === "Unaddressed");

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400 mx-auto mb-4" />
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">Support Dashboard</h1>
            <p className="text-slate-300 mt-1">Monitor and respond to customer feedback in real-time</p>
          </div>
          <Button
            variant="outline"
            onClick={loadDashboardData}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Dashboard Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Live Alerts */}
          <LiveAlertsPanel alerts={alerts} onDismiss={handleDismissAlert} onSnooze={handleSnoozeAlert} />

          {/* Interactive Chart */}
          <InteractiveChart 
            comments={filteredComments} 
            chartType={chartType}
            onChartTypeChange={setChartType}
          />

          {/* Filters - Full Width */}
          <div className="lg:col-span-2">
            <AdvancedFilters 
              filters={filters} 
              onFilterChange={setFilters}
              onReset={() => setFilters({
                status: "all",
                sentiment: "all",
                category: "all",
                severity: "all",
                dateFrom: null,
                dateTo: null,
                search: ""
              })}
            />
          </div>

          {/* Keyword Cloud */}
          <KeywordCloud comments={filteredComments} />

          {/* Escalation List */}
          <EscalationList 
            comments={filteredComments}
            onEscalate={handleEscalate}
          />
        </div>

        {/* Unaddressed Comments Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">
            Pending Comments ({unaddressedComments.length})
          </h2>
          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-56 bg-slate-800 rounded-lg animate-pulse shadow-lg" />
              ))}
            </div>
          ) : unaddressedComments.length === 0 ? (
            <div className="text-center py-12 bg-slate-800 rounded-2xl border-2 border-dashed border-slate-700 shadow-xl">
              <p className="text-slate-400">All caught up! No pending comments.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {unaddressedComments.map((comment, index) => (
                <UnaddressedCommentCard
                  key={comment.id}
                  comment={comment}
                  onGenerateResponse={handleGenerateResponse}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}