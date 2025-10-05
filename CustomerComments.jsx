import React, { useState, useEffect } from "react";
import { Comment } from "@/entities/Comment";
import { User } from "@/entities/User";
import { InvokeLLM } from "@/integrations/Core";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import CommentSubmissionForm from "../components/comments/CommentSubmissionForm";
import PublicCommentCard from "../components/comments/PublicCommentCard";
import { MessageSquare, Loader2 } from "lucide-react";

export default function CustomerComments() {
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const checkAuthAndLoad = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
        setIsAuthenticated(true);
        
        // If user doesn't have a role, redirect to Welcome to auto-assign
        if (!user.app_role) {
          navigate(createPageUrl("Welcome"));
          return;
        }
        
        loadComments();
      } catch (error) {
        // User not authenticated - redirect to Welcome page
        setIsAuthenticated(false);
        navigate(createPageUrl("Welcome"));
      }
    };
    
    checkAuthAndLoad();
  }, [navigate]);

  const loadComments = async () => {
    setIsLoading(true);
    const data = await Comment.list("-created_date");
    setComments(data);
    setIsLoading(false);
  };

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    
    const commentCreatedAt = Date.now();
    
    // Analyze sentiment using AI with stricter classification
    const sentimentAnalysis = await InvokeLLM({
      prompt: `Analyze the sentiment of this customer feedback and classify it as either "positive", "neutral", or "negative".

Be STRICT in your classification:
- Even MINOR complaints, concerns, issues, or disappointments should be classified as "negative"
- Even MINOR praise, satisfaction, or appreciation should be classified as "positive"
- Only classify as "neutral" if the comment is truly factual, informational, or completely ambiguous with no emotional tone

Customer feedback: "${formData.comment_text}"

Respond with only ONE word: positive, neutral, or negative.`,
    });

    const sentiment = sentimentAnalysis.toLowerCase().trim();
    const commentData = {
      ...formData,
      sentiment: sentiment
    };

    const newComment = await Comment.create(commentData);

    // If sentiment is negative, auto-generate and send response immediately
    if (sentiment === "negative") {
      const aiResponse = await InvokeLLM({
        prompt: `You are a helpful and empathetic customer support representative. 

A customer has left the following NEGATIVE feedback: "${formData.comment_text}"

Write a professional, warm, and apologetic response that:
1. Sincerely apologizes for their negative experience
2. Acknowledges their specific concern
3. Assures them that their feedback will be addressed
4. Keeps the response concise (2-3 sentences maximum)

Do not include any subject lines, greetings, or signatures. Just the response text.`,
      });

      const responseTime = Math.round((Date.now() - commentCreatedAt) / 1000);

      await Comment.update(newComment.id, {
        status: "Resolved",
        support_response: aiResponse,
        auto_responded: true,
        response_time_seconds: responseTime
      });
    }

    setIsSubmitting(false);
    loadComments();
  };

  const isSupport = currentUser?.app_role === 'support';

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
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/30">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white">Customer Feedback</h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            {isSupport 
              ? "View and manage all customer feedback" 
              : "Your voice matters. Share your experience and get instant AI-powered responses."}
          </p>
        </div>

        {/* Submission Form - Only show for customers */}
        {!isSupport && (
          isSubmitting ? (
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-700 p-12 text-center">
              <Loader2 className="w-12 h-12 animate-spin text-indigo-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-white">Analyzing your feedback...</p>
              <p className="text-sm text-slate-400 mt-2">AI is processing sentiment and generating response</p>
            </div>
          ) : (
            <CommentSubmissionForm onSubmit={handleSubmit} />
          )
        )}

        {/* Comments Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">All Feedback</h2>
            <div className="text-sm text-slate-400">
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-slate-800/50 rounded-lg animate-pulse border border-slate-700" />
              ))}
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-16 bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-700">
              <MessageSquare className="w-16 h-16 mx-auto text-slate-600 mb-4" />
              <p className="text-slate-400 text-lg">No feedback yet. Be the first to share!</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {comments.map((comment, index) => (
                <PublicCommentCard key={comment.id} comment={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}