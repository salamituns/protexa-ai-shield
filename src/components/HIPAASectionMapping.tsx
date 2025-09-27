import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Shield, 
  ChevronDown, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  ExternalLink,
  RefreshCw
} from "lucide-react";

interface HIPAASection {
  section: string;
  confidence: number;
  relevance: string;
  requirements: string[];
}

interface HIPAASectionMappingProps {
  sections: HIPAASection[];
  onSectionSelect?: (section: string) => void;
  onRefresh?: () => void;
  loading?: boolean;
  className?: string;
}

export function HIPAASectionMapping({ 
  sections, 
  onSectionSelect, 
  onRefresh, 
  loading = false,
  className = ""
}: HIPAASectionMappingProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600";
    if (confidence >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.8) return "bg-green-100 text-green-800";
    if (confidence >= 0.6) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return "High";
    if (confidence >= 0.6) return "Medium";
    return "Low";
  };

  const getSectionIcon = (section: string) => {
    if (section.includes("Administrative")) return Shield;
    if (section.includes("Physical")) return Shield;
    if (section.includes("Technical")) return Shield;
    return Shield;
  };

  const getSectionType = (section: string) => {
    if (section.includes("164.308")) return "Administrative Safeguards";
    if (section.includes("164.310")) return "Physical Safeguards";
    if (section.includes("164.312")) return "Technical Safeguards";
    return "Other";
  };

  if (sections.length === 0) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-500" />
            HIPAA Section Mapping
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <Shield className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No HIPAA sections identified for this document
            </p>
            {onRefresh && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onRefresh}
                disabled={loading}
                className="mt-2"
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Re-analyze
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-500" />
            HIPAA Section Mapping
            <Badge variant="secondary">{sections.length} sections</Badge>
          </div>
          {onRefresh && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRefresh}
              disabled={loading}
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sections.map((section, index) => {
          const isExpanded = expandedSections.has(section.section);
          const Icon = getSectionIcon(section.section);
          const sectionType = getSectionType(section.section);
          
          return (
            <Collapsible 
              key={section.section} 
              open={isExpanded}
              onOpenChange={() => toggleSection(section.section)}
            >
              <CollapsibleTrigger asChild>
                <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-blue-500" />
                    <div className="text-left">
                      <div className="font-medium text-sm">{section.section}</div>
                      <div className="text-xs text-muted-foreground">{sectionType}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getConfidenceBadge(section.confidence)}>
                      {getConfidenceLabel(section.confidence)}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Progress 
                        value={section.confidence * 100} 
                        className="w-16 h-2"
                      />
                      <span className={`text-xs font-medium ${getConfidenceColor(section.confidence)}`}>
                        {Math.round(section.confidence * 100)}%
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>
                </div>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="space-y-3">
                <div className="p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-sm mb-1">Relevance</div>
                      <p className="text-sm text-muted-foreground">{section.relevance}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-sm mb-1">Key Requirements</div>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {section.requirements.map((requirement, reqIndex) => (
                          <li key={reqIndex} className="flex items-start gap-2">
                            <span className="text-green-500 mt-1">•</span>
                            <span>{requirement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                
                {onSectionSelect && (
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => onSectionSelect(section.section)}
                      className="flex-1"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                )}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
        
        <div className="pt-2 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertTriangle className="h-3 w-3" />
            <span>
              Confidence scores indicate how well this document addresses each HIPAA section
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
