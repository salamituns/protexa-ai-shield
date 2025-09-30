import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  Eye, 
  EyeOff, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  FileText,
  User,
  Calendar,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Hash,
  Lock,
  Unlock,
  RefreshCw,
  Loader2,
  Info
} from "lucide-react";

interface PHIDetection {
  type: 'name' | 'email' | 'phone' | 'ssn' | 'address' | 'date' | 'medical_record' | 'insurance' | 'other';
  value: string;
  confidence: number;
  startIndex: number;
  endIndex: number;
  category: 'direct' | 'indirect' | 'quasi';
  riskLevel: 'high' | 'medium' | 'low';
}

interface PHIHandlingResult {
  originalText: string;
  processedText: string;
  detections: PHIDetection[];
  deidentificationMethod: 'masking' | 'tokenization' | 'encryption' | 'removal';
  confidence: number;
  riskAssessment: {
    overallRisk: 'high' | 'medium' | 'low';
    riskScore: number;
    recommendations: string[];
  };
  auditTrail: {
    timestamp: string;
    action: string;
    user: string;
    details: string;
  }[];
}

interface PHIHandlingProps {
  text?: string;
  onProcessed?: (result: PHIHandlingResult) => void;
  autoProcess?: boolean;
  disabled?: boolean;
}

export function PHIHandling({ 
  text = "", 
  onProcessed,
  autoProcess = true,
  disabled = false 
}: PHIHandlingProps) {
  const [inputText, setInputText] = useState(text);
  const [processingResult, setProcessingResult] = useState<PHIHandlingResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-process when text changes
  useEffect(() => {
    if (autoProcess && inputText.trim() && !disabled) {
      processText();
    }
  }, [inputText, autoProcess, disabled]);

  const processText = async () => {
    if (!inputText.trim() || disabled) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Simulate AI-powered PHI detection and de-identification
      const result = await simulatePHIProcessing(inputText);
      setProcessingResult(result);
      onProcessed?.(result);
    } catch (err) {
      console.error('PHI processing error:', err);
      setError('Failed to process text for PHI');
    } finally {
      setIsProcessing(false);
    }
  };

  const simulatePHIProcessing = async (text: string): Promise<PHIHandlingResult> => {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const detections: PHIDetection[] = [];
    let processedText = text;

    // Simple regex-based PHI detection (in real implementation, this would use AI)
    const patterns = [
      { type: 'email' as const, regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, category: 'direct' as const },
      { type: 'phone' as const, regex: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, category: 'direct' as const },
      { type: 'ssn' as const, regex: /\b\d{3}-?\d{2}-?\d{4}\b/g, category: 'direct' as const },
      { type: 'name' as const, regex: /\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, category: 'direct' as const },
      { type: 'date' as const, regex: /\b\d{1,2}\/\d{1,2}\/\d{4}\b/g, category: 'indirect' as const },
      { type: 'address' as const, regex: /\b\d+\s+[A-Za-z\s]+(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd)\b/g, category: 'direct' as const }
    ];

    patterns.forEach(pattern => {
      const matches = text.match(pattern.regex);
      if (matches) {
        matches.forEach(match => {
          const startIndex = text.indexOf(match);
          const endIndex = startIndex + match.length;
          
          detections.push({
            type: pattern.type,
            value: match,
            confidence: 0.8 + Math.random() * 0.2,
            startIndex,
            endIndex,
            category: pattern.category,
            riskLevel: pattern.category === 'direct' ? 'high' : 'medium'
          });

          // Replace with masked version
          const maskedValue = getMaskedValue(match, pattern.type);
          processedText = processedText.replace(match, maskedValue);
        });
      }
    });

    // Calculate risk assessment
    const riskScore = calculateRiskScore(detections);
    const overallRisk = riskScore >= 0.7 ? 'high' : riskScore >= 0.4 ? 'medium' : 'low';

    return {
      originalText: text,
      processedText,
      detections,
      deidentificationMethod: 'masking',
      confidence: 0.85,
      riskAssessment: {
        overallRisk,
        riskScore,
        recommendations: generateRecommendations(detections, overallRisk)
      },
      auditTrail: [{
        timestamp: new Date().toISOString(),
        action: 'PHI_DETECTION',
        user: 'system',
        details: `Detected ${detections.length} PHI elements`
      }]
    };
  };

  const getMaskedValue = (value: string, type: string): string => {
    switch (type) {
      case 'email':
        return value.replace(/(.{2}).*(@.*)/, '$1***$2');
      case 'phone':
        return value.replace(/\d/g, 'X');
      case 'ssn':
        return 'XXX-XX-XXXX';
      case 'name':
        return value.split(' ').map(name => name[0] + '*'.repeat(name.length - 1)).join(' ');
      case 'date':
        return 'XX/XX/XXXX';
      case 'address':
        return 'XXX [ADDRESS REDACTED]';
      default:
        return '*'.repeat(value.length);
    }
  };

  const calculateRiskScore = (detections: PHIDetection[]): number => {
    if (detections.length === 0) return 0;

    const weights = {
      'high': 0.8,
      'medium': 0.5,
      'low': 0.2
    };

    const categoryWeights = {
      'direct': 1.0,
      'indirect': 0.6,
      'quasi': 0.3
    };

    const totalScore = detections.reduce((sum, detection) => {
      const riskWeight = weights[detection.riskLevel];
      const categoryWeight = categoryWeights[detection.category];
      return sum + (riskWeight * categoryWeight * detection.confidence);
    }, 0);

    return Math.min(1, totalScore / detections.length);
  };

  const generateRecommendations = (detections: PHIDetection[], overallRisk: string): string[] => {
    const recommendations: string[] = [];

    if (overallRisk === 'high') {
      recommendations.push('Consider additional encryption before AI processing');
      recommendations.push('Review data handling procedures');
    }

    if (detections.some(d => d.type === 'ssn')) {
      recommendations.push('SSN detected - ensure proper encryption');
    }

    if (detections.some(d => d.type === 'medical_record')) {
      recommendations.push('Medical record numbers require special handling');
    }

    if (detections.length > 5) {
      recommendations.push('High volume of PHI detected - consider batch processing');
    }

    return recommendations;
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return Mail;
      case 'phone': return Phone;
      case 'ssn': return Hash;
      case 'name': return User;
      case 'date': return Calendar;
      case 'address': return MapPin;
      case 'medical_record': return FileText;
      case 'insurance': return CreditCard;
      default: return AlertTriangle;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'direct': return 'bg-red-100 text-red-800';
      case 'indirect': return 'bg-yellow-100 text-yellow-800';
      case 'quasi': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (disabled) {
    return null;
  }

  return (
    <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-600" />
            PHI Detection & De-identification
            {processingResult && (
              <Badge className={`text-xs ${getRiskColor(processingResult.riskAssessment.overallRisk)}`}>
                {processingResult.riskAssessment.overallRisk.toUpperCase()} RISK
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowDetails(!showDetails)}
              className="gap-2"
            >
              {showDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showDetails ? 'Hide' : 'Show'} Details
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={processText}
              disabled={isProcessing || !inputText.trim()}
              className="gap-2"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isProcessing ? 'Processing...' : 'Process'}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Input Text */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Text to Process</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter text that may contain PHI..."
            className="w-full p-3 border rounded-lg resize-none"
            rows={4}
            disabled={isProcessing}
          />
        </div>

        {isProcessing ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Processing text for PHI...</span>
            </div>
            <Progress value={66} className="w-full" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={processText}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        ) : processingResult ? (
          <>
            {/* Risk Assessment */}
            <div className="p-4 border rounded-lg bg-background">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm">Risk Assessment</h4>
                <Badge className={`text-xs ${getRiskColor(processingResult.riskAssessment.overallRisk)}`}>
                  {processingResult.riskAssessment.overallRisk.toUpperCase()}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Risk Score</span>
                  <span className="font-medium">
                    {Math.round(processingResult.riskAssessment.riskScore * 100)}%
                  </span>
                </div>
                <Progress 
                  value={processingResult.riskAssessment.riskScore * 100} 
                  className="w-full"
                />
              </div>
            </div>

            {/* Processed Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Processed Text</label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowOriginal(!showOriginal)}
                  className="gap-2"
                >
                  {showOriginal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showOriginal ? 'Hide' : 'Show'} Original
                </Button>
              </div>
              <div className="p-3 border rounded-lg bg-muted/50">
                <p className="text-sm whitespace-pre-wrap">
                  {showOriginal ? processingResult.originalText : processingResult.processedText}
                </p>
              </div>
            </div>

            {/* PHI Detections */}
            {processingResult.detections.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm">
                  Detected PHI ({processingResult.detections.length})
                </h4>
                <div className="space-y-2">
                  {processingResult.detections.map((detection, index) => {
                    const TypeIcon = getTypeIcon(detection.type);
                    
                    return (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <TypeIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium text-sm capitalize">
                              {detection.type.replace('_', ' ')}
                            </span>
                            <Badge className={`text-xs ${getCategoryColor(detection.category)}`}>
                              {detection.category}
                            </Badge>
                            <Badge className={`text-xs ${getRiskColor(detection.riskLevel)}`}>
                              {detection.riskLevel}
                            </Badge>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {Math.round(detection.confidence * 100)}% confidence
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          <span className="font-mono bg-muted px-2 py-1 rounded">
                            {detection.value}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {processingResult.riskAssessment.recommendations.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-amber-700">Recommendations</h4>
                <div className="space-y-1">
                  {processingResult.riskAssessment.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm text-amber-700">
                      <div className="w-1 h-1 bg-amber-700 rounded-full mt-2 flex-shrink-0" />
                      <span>{recommendation}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Technical Details */}
            {showDetails && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Technical Details</h4>
                <div className="text-xs space-y-1">
                  <div>De-identification Method: {processingResult.deidentificationMethod}</div>
                  <div>Confidence: {Math.round(processingResult.confidence * 100)}%</div>
                  <div>Detections: {processingResult.detections.length}</div>
                  <div>Processing Time: {new Date().toLocaleTimeString()}</div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-4">
            <Shield className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Enter text above to detect and de-identify PHI
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
