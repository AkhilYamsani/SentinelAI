import React, { useState, useEffect } from "react";
import { Comment } from "@/entities/Comment";
import { User } from "@/entities/User";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

import TeamPerformanceMetrics from "../components/dashboard/TeamPerformanceMetrics";
import CustomerJourneyTimeline from "../components/dashboard/CustomerJourneyTimeline";
import ExportReports from "../components/dashboard/ExportReports";
import AgentLeaderboard from "../components/dashboard/AgentLeaderboard";

export default function ReportsLeaderboards() {
  const navigate = useNavigate();
  const [allComments, setAllComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuthAndLoadComments = async () => {
      try {
        const user = await User.me();
        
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
        await loadComments();
      } catch (error) {
        setIsAuthenticated(false);
        navigate(createPageUrl("Welcome"));
      }
    };
    
    checkAuthAndLoadComments();
  }, [navigate]);

  const loadComments = async () => {
    setIsLoading(true);
    const comments = await Comment.list("-created_date");
    setAllComments(comments);
    setIsLoading(false);
  };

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
            <h1 className="text-3xl md:text-4xl font-bold text-white">Reports & Leaderboards</h1>
            <p className="text-slate-400 mt-1">Team performance analytics and insights</p>
          </div>
          <Button 
            variant="outline" 
            onClick={loadComments}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 bg-slate-800/50 rounded-lg animate-pulse shadow-lg border border-slate-700" />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Agent Leaderboard */}
            <AgentLeaderboard comments={allComments} />

            {/* Export Reports */}
            <ExportReports comments={allComments} />

            {/* Team Performance - Full Width */}
            <div className="lg:col-span-2">
              <TeamPerformanceMetrics comments={allComments} />
            </div>

            {/* Customer Journey - Full Width */}
            <div className="lg:col-span-2">
              <CustomerJourneyTimeline comments={allComments} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}