import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { MessageSquare, LayoutDashboard, LogOut, User, Shield, BarChart3, History } from "lucide-react";
import { User as UserEntity } from "@/entities/User";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await UserEntity.me();
        setUser(currentUser);
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    await UserEntity.logout();
    navigate(createPageUrl("Welcome"));
  };

  const isSupport = user?.app_role === 'support';
  const isCustomer = user?.app_role === 'customer';

  const navigationItems = [
    {
      title: "Customer Feedback",
      url: createPageUrl("CustomerComments"),
      icon: MessageSquare,
      showFor: ['customer', 'support']
    },
    {
      title: "Support Dashboard",
      url: createPageUrl("SupportDashboard"),
      icon: LayoutDashboard,
      showFor: ['support']
    },
    {
      title: "Comment History",
      url: createPageUrl("CommentHistory"),
      icon: History,
      showFor: ['support']
    },
    {
      title: "Reports & Leaderboards",
      url: createPageUrl("ReportsLeaderboards"),
      icon: BarChart3,
      showFor: ['support']
    },
  ];

  const visibleNavItems = navigationItems.filter(
    item => !item.showFor || item.showFor.includes(user?.app_role)
  );

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Sidebar className="border-r border-slate-700/50 bg-slate-900 shadow-2xl">
          <SidebarHeader className="border-b border-slate-700/50 p-6 bg-slate-900/95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-white text-lg">SENTINELAI</h2>
                <p className="text-xs text-slate-400">Sentiment Analysis System</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3 bg-slate-900">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {visibleNavItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`hover:bg-indigo-500/20 hover:text-indigo-300 transition-all duration-200 rounded-xl mb-1 ${
                          location.pathname === item.url ? 'bg-indigo-500/30 text-indigo-300 shadow-lg shadow-indigo-500/20' : 'text-slate-300'
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-700/50 p-4 bg-slate-900/95">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
                    isSupport ? 'bg-gradient-to-br from-purple-500 to-purple-600' : 'bg-gradient-to-br from-emerald-500 to-emerald-600'
                  }`}>
                    {isSupport ? (
                      <Shield className="w-5 h-5 text-white" />
                    ) : (
                      <User className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-white text-sm truncate">{user?.full_name || 'User'}</p>
                      <Badge variant="secondary" className={`text-xs ${
                        isSupport ? 'bg-purple-500/30 text-purple-200 border-purple-500/40' : 'bg-emerald-500/30 text-emerald-200 border-emerald-500/40'
                      }`}>
                        {isSupport ? 'Support' : 'Customer'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="w-full gap-2 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 border-slate-700 hover:border-red-500/50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(createPageUrl("Welcome"))}
                className="w-full gap-2 bg-slate-800 hover:bg-indigo-500/20 text-slate-300 hover:text-indigo-400 border-slate-700 hover:border-indigo-500/50 transition-colors"
              >
                <User className="w-4 h-4" />
                Get Started
              </Button>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-slate-800 p-2 rounded-lg transition-colors text-slate-300" />
              <h1 className="text-xl font-bold text-white">SENTINELAI</h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}