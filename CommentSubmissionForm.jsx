import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function CommentSubmissionForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    user_alias: "",
    comment_text: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.user_alias.trim() || !formData.comment_text.trim()) return;
    
    setIsSubmitting(true);
    await onSubmit(formData);
    setFormData({ user_alias: "", comment_text: "" });
    setIsSubmitting(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border border-slate-700 shadow-xl bg-slate-800/50 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-700">
          <CardTitle className="text-2xl font-bold text-white">Share Your Feedback</CardTitle>
          <p className="text-slate-300 mt-2">We value your thoughts and experiences</p>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="alias" className="text-slate-200 font-medium">Your Name or Alias</Label>
              <Input
                id="alias"
                placeholder="How should we call you?"
                value={formData.user_alias}
                onChange={(e) => setFormData({ ...formData, user_alias: e.target.value })}
                className="border-slate-600 bg-slate-900/50 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all"
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="comment" className="text-slate-200 font-medium">Your Comment</Label>
              <Textarea
                id="comment"
                placeholder="Tell us what's on your mind..."
                value={formData.comment_text}
                onChange={(e) => setFormData({ ...formData, comment_text: e.target.value })}
                className="h-32 border-slate-600 bg-slate-900/50 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all resize-none"
                disabled={isSubmitting}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/30 transition-all duration-200"
              disabled={isSubmitting || !formData.user_alias.trim() || !formData.comment_text.trim()}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Feedback
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}