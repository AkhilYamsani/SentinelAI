import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, X, Clock, AlertTriangle, TrendingUp, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

export default function LiveAlertsPanel({ alerts, onDismiss, onSnooze }) {
  const [expandedAlert, setExpandedAlert] = useState(null);

  const severityConfig = {
    critical: {
      bg: "bg-red-50",
      border: "border-red-500",
      icon: "text-red-600",
      badge: "bg-red-100 text-red-800"
    },
    warning: {
      bg: "bg-amber-50",
      border: "border-amber-500",
      icon: "text-amber-600",
      badge: "bg-amber-100 text-amber-800"
    },
    info: {
      bg: "bg-blue-50",
      border: "border-blue-500",
      icon: "text-blue-600",
      badge: "bg-blue-100 text-blue-800"
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case "sentiment_spike": return TrendingUp;
      case "escalation": return AlertTriangle;
      case "keyword_trend": return Zap;
      default: return Bell;
    }
  };

  const activeAlerts = alerts.filter(a => !a.dismissed_by && (!a.snoozed_until || new Date(a.snoozed_until) < new Date()));

  return (
    <Card className="shadow-xl border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <Bell className="w-5 h-5 text-white" />
            </div>
            Live Alerts
          </CardTitle>
          {activeAlerts.length > 0 && (
            <Badge className="bg-red-500 text-white animate-pulse">
              {activeAlerts.length} Active
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {activeAlerts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8"
            >
              <Bell className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="text-slate-500">All clear! No active alerts.</p>
            </motion.div>
          ) : (
            activeAlerts.map((alert, index) => {
              const config = severityConfig[alert.severity];
              const Icon = getAlertIcon(alert.alert_type);
              
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className={`mb-3 p-4 rounded-xl border-l-4 ${config.border} ${config.bg} transition-all duration-200 hover:shadow-md`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`w-8 h-8 rounded-lg bg-white flex items-center justify-center flex-shrink-0 ${config.icon}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-slate-900">{alert.title}</h4>
                          <Badge className={config.badge}>
                            {alert.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-700">{alert.message}</p>
                        <p className="text-xs text-slate-500 mt-2">
                          {format(new Date(alert.created_date), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onSnooze(alert.id)}
                      >
                        <Clock className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-red-100"
                        onClick={() => onDismiss(alert.id)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}