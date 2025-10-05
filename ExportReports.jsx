import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function ExportReports({ comments }) {
  const [exportType, setExportType] = useState("csv");
  const [isExporting, setIsExporting] = useState(false);

  const exportData = async () => {
    setIsExporting(true);
    
    // Simulate export delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm');
    
    if (exportType === "csv") {
      // Generate CSV
      const headers = ["Date", "User", "Sentiment", "Status", "Category", "Comment", "Response", "Response Time"];
      const rows = comments.map(c => [
        format(new Date(c.created_date), 'yyyy-MM-dd HH:mm'),
        c.user_alias,
        c.sentiment || 'neutral',
        c.status,
        c.category || 'General',
        `"${c.comment_text.replace(/"/g, '""')}"`,
        c.support_response ? `"${c.support_response.replace(/"/g, '""')}"` : '',
        c.response_time_seconds || ''
      ]);
      
      const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sentiment-report_${timestamp}.csv`;
      a.click();
    } else {
      // Generate JSON report
      const report = {
        generated_at: new Date().toISOString(),
        summary: {
          total_comments: comments.length,
          positive: comments.filter(c => c.sentiment === "positive").length,
          neutral: comments.filter(c => c.sentiment === "neutral" || !c.sentiment).length,
          negative: comments.filter(c => c.sentiment === "negative").length,
          resolved: comments.filter(c => c.status === "Resolved").length,
          avg_response_time: comments
            .filter(c => c.response_time_seconds)
            .reduce((sum, c) => sum + c.response_time_seconds, 0) / 
            (comments.filter(c => c.response_time_seconds).length || 1)
        },
        comments: comments.map(c => ({
          date: c.created_date,
          user: c.user_alias,
          sentiment: c.sentiment,
          status: c.status,
          category: c.category,
          comment: c.comment_text,
          response: c.support_response,
          response_time: c.response_time_seconds,
          auto_responded: c.auto_responded
        }))
      };
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sentiment-report_${timestamp}.json`;
      a.click();
    }
    
    setIsExporting(false);
  };

  const sentimentCounts = {
    positive: comments.filter(c => c.sentiment === "positive").length,
    neutral: comments.filter(c => c.sentiment === "neutral" || !c.sentiment).length,
    negative: comments.filter(c => c.sentiment === "negative").length
  };

  return (
    <Card className="shadow-xl border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
            <FileText className="w-5 h-5 text-white" />
          </div>
          Export Reports
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {/* Summary */}
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 mb-6 border border-slate-200">
          <h4 className="font-semibold text-slate-900 mb-3">Report Summary</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Total Comments:</span>
              <span className="font-semibold text-slate-900">{comments.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Resolved:</span>
              <span className="font-semibold text-blue-600">
                {comments.filter(c => c.status === "Resolved").length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-green-600">Positive:</span>
              <span className="font-semibold text-green-700">{sentimentCounts.positive}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-orange-600">Neutral:</span>
              <span className="font-semibold text-orange-700">{sentimentCounts.neutral}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-red-600">Negative:</span>
              <span className="font-semibold text-red-700">{sentimentCounts.negative}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Unaddressed:</span>
              <span className="font-semibold text-amber-600">
                {comments.filter(c => c.status === "Unaddressed").length}
              </span>
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 block">
              Export Format
            </label>
            <Select value={exportType} onValueChange={setExportType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV Spreadsheet</SelectItem>
                <SelectItem value="json">JSON Report</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={exportData}
            disabled={isExporting || comments.length === 0}
            className="w-full bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white shadow-lg"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Export {exportType.toUpperCase()} Report
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}