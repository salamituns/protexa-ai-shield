import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp, CheckSquare } from "lucide-react";
import { AIDashboardSnapshotResult } from "@/hooks/useAIService";

interface AIDashboardSnapshotProps {
  snapshot: AIDashboardSnapshotResult | null;
  onRefresh: () => void;
  loading?: boolean;
}

export const AIDashboardSnapshot = ({ snapshot, onRefresh, loading }: AIDashboardSnapshotProps) => {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Executive Snapshot
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={onRefresh}
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Refresh"}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {snapshot ? (
          <>
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium">{snapshot.snapshot}</p>
            </div>
            
            <div>
              <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Top Priorities
              </h4>
              <div className="space-y-2">
                {snapshot.priorities.map((priority, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <CheckSquare className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <span>{priority}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-6">
            <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Click refresh to generate AI insights
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};