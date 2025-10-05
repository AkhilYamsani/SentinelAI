import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Loader2 } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function Welcome() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAndSetupUser = async () => {
      try {
        const user = await User.me();
        
        // If user doesn't have a role, assign customer by default
        if (!user.app_role) {
          await User.updateMyUserData({ app_role: "customer" });
          // Redirect to customer page
          navigate(createPageUrl("CustomerComments"));
        } else {
          // User already has a role, redirect to appropriate page
          const redirectPage = user.app_role === "customer" ? "CustomerComments" : "SupportDashboard";
          navigate(createPageUrl(redirectPage));
        }
      } catch (error) {
        // User not authenticated, redirect to login
        const redirectUrl = window.location.origin + createPageUrl("Welcome");
        await User.loginWithRedirect(redirectUrl);
      }
    };
    
    checkAndSetupUser();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl animate-pulse">
            <MessageSquare className="w-10 h-10 text-white" />
          </div>
        </div>
        <Loader2 className="w-12 h-12 animate-spin text-indigo-400 mx-auto mb-4" />
        <p className="text-slate-300 text-lg">Setting up your account...</p>
      </div>
    </div>
  );
}