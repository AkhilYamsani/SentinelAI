import React, { useState, useEffect } from "react";
import { Comment } from "@/entities/Comment";
import { User } from "@/entities/User";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, Search, Filter } from "lucide-react";
import ResolvedCommentCard from "../components/dashboard/ResolvedCommentCard";
import { motion } from "framer-motion";

export default function CommentHistory() {
  const navigate = useNavigate();
  const [allComments, setAllComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sentimentFilter, setSentimentFilter] = useState("all");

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

  const filteredComments = allComments.filter(comment => {
    const matchesSearch = searchTerm === "" || 
      comment.comment_text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comment.user_alias.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || comment.status === statusFilter;
    const matchesSentiment = sentimentFilter === "all" || comment.sentiment === sentimentFilter;
    
    return matchesSearch && matchesStatus && matchesSentiment;
  });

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
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">Comment History</h1>
            <p className="text-slate-400 mt-1">Complete archive of all customer feedback</p>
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

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-xl border border-slate-700 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-lg text-white">Filter History</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Search comments or users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Unaddressed">Unaddressed</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
                <SelectItem value="Escalated">Escalated</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
              <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                <SelectValue placeholder="All Sentiments" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="all">All Sentiments</SelectItem>
                <SelectItem value="positive">Positive</SelectItem>
                <SelectItem value="neutral">Neutral</SelectItem>
                <SelectItem value="negative">Negative</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-slate-700 shadow-lg">
            <div className="text-2xl font-bold text-white">{allComments.length}</div>
            <div className="text-sm text-slate-400">Total Comments</div>
          </div>
          <div className="bg-emerald-900/30 backdrop-blur-sm rounded-xl p-4 border border-emerald-500/30 shadow-lg">
            <div className="text-2xl font-bold text-emerald-400">
              {allComments.filter(c => c.sentiment === "positive").length}
            </div>
            <div className="text-sm text-emerald-300">Positive</div>
          </div>
          <div className="bg-amber-900/30 backdrop-blur-sm rounded-xl p-4 border border-amber-500/30 shadow-lg">
            <div className="text-2xl font-bold text-amber-400">
              {allComments.filter(c => c.sentiment === "neutral" || !c.sentiment).length}
            </div>
            <div className="text-sm text-amber-300">Neutral</div>
          </div>
          <div className="bg-red-900/30 backdrop-blur-sm rounded-xl p-4 border border-red-500/30 shadow-lg">
            <div className="text-2xl font-bold text-red-400">
              {allComments.filter(c => c.sentiment === "negative").length}
            </div>
            <div className="text-sm text-red-300">Negative</div>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">
              {filteredComments.length} {filteredComments.length === 1 ? 'Comment' : 'Comments'}
            </h2>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-slate-800/50 rounded-lg animate-pulse shadow-lg border border-slate-700" />
              ))}
            </div>
          ) : filteredComments.length === 0 ? (
            <div className="text-center py-12 bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-700 shadow-lg">
              <p className="text-slate-400">No comments found matching your filters</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredComments.map((comment, index) => (
                <ResolvedCommentCard
                  key={comment.id}
                  comment={comment}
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