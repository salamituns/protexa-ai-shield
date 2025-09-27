import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Info, 
  FileText, 
  CheckSquare, 
  Shield, 
  BarChart3,
  Clock,
  User,
  Database,
  Brain,
  ArrowRight,
  ExternalLink,
  Copy,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight
} from "lucide-react";

interface DataSource {
  id: string;
  type: 'evidence' | 'task' | 'assessment' | 'report' | 'user' | 'system';
  title: string;
  description: string;
  timestamp: string;
  confidence: number;
  metadata: Record<string, any>;
  url?: string;
}

interface AIProcessingStep {
  step: string;
  description: string;
  input: string;
  output: string;
  confidence: number;
  timestamp: string;
  processingTime: number; // in milliseconds
}

interface ProvenanceData {
  aiModel: string;
  modelVersion: string;
  processingSteps: AIProcessingStep[];
  dataSources: DataSource[];
  confidence: number;
  processingTime: number;
  timestamp: string;
  explanation: string;
  limitations: string[];
  recommendations: string[];
}

interface ProvenanceExplainerProps {
  provenanceData?: ProvenanceData;
  loading?: boolean;
  onSourceClick?: (source: DataSource) => void;
  disabled?: boolean;
}

export function ProvenanceExplainer({ 
  provenanceData, 
  loading = false,
  onSourceClick,
  disabled = false 
}: ProvenanceExplainerProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['sources', 'steps']));
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'evidence': return FileText;
      case 'task': return CheckSquare;
      case 'assessment': return Shield;
      case 'report': return BarChart3;
      case 'user': return User;
      case 'system': return Database;
      default: return FileText;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'evidence': return 'bg-blue-100 text-blue-800';
      case 'task': return 'bg-green-100 text-green-800';
      case 'assessment': return 'bg-purple-100 text-purple-800';
      case 'report': return 'bg-orange-100 text-orange-800';
      case 'user': return 'bg-gray-100 text-gray-800';
      case 'system': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.9) return 'Very High';
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    if (confidence >= 0.4) return 'Low';
    return 'Very Low';
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (disabled) {
    return null;
  }

  if (loading) {
    return (
      <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-600" />
            AI Result Provenance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardContent>
      </Card>
    );
  }

  if (!provenanceData) {
    return (
      <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center space-y-2">
            <Info className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">No provenance data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-600" />
            AI Result Provenance
            <Badge variant="outline" className="text-blue-600 border-blue-300">
              {Math.round(provenanceData.confidence * 100)}% confidence
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="gap-2"
            >
              {showTechnicalDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showTechnicalDetails ? 'Hide' : 'Show'} Technical Details
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overview */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Overview</h4>
          <p className="text-sm text-muted-foreground">{provenanceData.explanation}</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-semibold">{provenanceData.aiModel}</div>
              <div className="text-xs text-muted-foreground">AI Model</div>
            </div>
            <div>
              <div className="text-lg font-semibold">{provenanceData.modelVersion}</div>
              <div className="text-xs text-muted-foreground">Version</div>
            </div>
            <div>
              <div className="text-lg font-semibold">{provenanceData.processingTime}ms</div>
              <div className="text-xs text-muted-foreground">Processing Time</div>
            </div>
            <div>
              <div className={`text-lg font-semibold ${getConfidenceColor(provenanceData.confidence)}`}>
                {getConfidenceLabel(provenanceData.confidence)}
              </div>
              <div className="text-xs text-muted-foreground">Confidence</div>
            </div>
          </div>
        </div>

        {/* Data Sources */}
        <div className="space-y-3">
          <Button
            variant="ghost"
            onClick={() => toggleSection('sources')}
            className="flex items-center gap-2 p-0 h-auto font-medium"
          >
            {expandedSections.has('sources') ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            Data Sources ({provenanceData.dataSources.length})
          </Button>
          
          {expandedSections.has('sources') && (
            <div className="space-y-2">
              {provenanceData.dataSources.map((source, index) => {
                const SourceIcon = getTypeIcon(source.type);
                
                return (
                  <div
                    key={index}
                    className="p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => onSourceClick?.(source)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <SourceIcon className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-medium text-sm">{source.title}</h5>
                            <Badge className={`text-xs ${getTypeColor(source.type)}`}>
                              {source.type}
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getConfidenceColor(source.confidence)}`}
                            >
                              {Math.round(source.confidence * 100)}%
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {source.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">
                            {new Date(source.timestamp).toLocaleString()}
                          </div>
                        </div>
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Processing Steps */}
        <div className="space-y-3">
          <Button
            variant="ghost"
            onClick={() => toggleSection('steps')}
            className="flex items-center gap-2 p-0 h-auto font-medium"
          >
            {expandedSections.has('steps') ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            Processing Steps ({provenanceData.processingSteps.length})
          </Button>
          
          {expandedSections.has('steps') && (
            <div className="space-y-3">
              {provenanceData.processingSteps.map((step, index) => (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium text-sm">{step.step}</h5>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getConfidenceColor(step.confidence)}`}
                      >
                        {Math.round(step.confidence * 100)}%
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {step.processingTime}ms
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{step.description}</p>
                  
                  {showTechnicalDetails && (
                    <div className="space-y-2">
                      <div>
                        <h6 className="text-xs font-medium mb-1">Input:</h6>
                        <div className="text-xs font-mono bg-muted p-2 rounded">
                          {step.input}
                        </div>
                      </div>
                      <div>
                        <h6 className="text-xs font-medium mb-1">Output:</h6>
                        <div className="text-xs font-mono bg-muted p-2 rounded">
                          {step.output}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Limitations */}
        {provenanceData.limitations.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-amber-700">Limitations</h4>
            <div className="space-y-1">
              {provenanceData.limitations.map((limitation, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-amber-700">
                  <div className="w-1 h-1 bg-amber-700 rounded-full mt-2 flex-shrink-0" />
                  <span>{limitation}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {provenanceData.recommendations.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-green-700">Recommendations</h4>
            <div className="space-y-1">
              {provenanceData.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-green-700">
                  <div className="w-1 h-1 bg-green-700 rounded-full mt-2 flex-shrink-0" />
                  <span>{recommendation}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Technical Details */}
        {showTechnicalDetails && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Technical Details</h4>
            <div className="text-xs font-mono bg-muted p-3 rounded">
              <div>Model: {provenanceData.aiModel} v{provenanceData.modelVersion}</div>
              <div>Processing Time: {provenanceData.processingTime}ms</div>
              <div>Timestamp: {new Date(provenanceData.timestamp).toISOString()}</div>
              <div>Data Sources: {provenanceData.dataSources.length}</div>
              <div>Processing Steps: {provenanceData.processingSteps.length}</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
