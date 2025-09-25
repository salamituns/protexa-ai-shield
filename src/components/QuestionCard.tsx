import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { SmartAnswerSuggestions } from '@/components/SmartAnswerSuggestions';
import { LinkedEvidence } from '@/components/LinkedEvidence';
import { HelpCircle, Upload, FileText, ChevronLeft, ChevronRight, Save } from 'lucide-react';

interface QuestionCardProps {
  question: string;
  reference: string;
  onAnswer: (answer: { response: string; notes?: string; evidence?: File }) => void;
  onNext?: () => void;
  onPrevious?: () => void;
  onSaveAndExit?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  questionNumber?: number;
  totalQuestions?: number;
  currentResponse?: {
    response?: string;
    notes?: string;
    evidence?: string;
  };
  questionId?: string;
  pastAnswers?: Record<string, any>;
  evidence?: any[];
  enableAISuggestions?: boolean;
}

export function QuestionCard({ 
  question, 
  reference, 
  onAnswer,
  onNext,
  onPrevious,
  onSaveAndExit,
  canGoNext = true,
  canGoPrevious = true,
  questionNumber = 1,
  totalQuestions = 35,
  currentResponse,
  questionId,
  pastAnswers = {},
  evidence = [],
  enableAISuggestions = true
}: QuestionCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>(currentResponse?.response || '');
  const [notes, setNotes] = useState(currentResponse?.notes || '');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Update local state when currentResponse changes (i.e., when navigating between questions)
  React.useEffect(() => {
    setSelectedAnswer(currentResponse?.response || '');
    setNotes(currentResponse?.notes || '');
    setUploadedFile(null); // Reset file input when changing questions
  }, [currentResponse]);

  const handleSubmit = () => {
    if (selectedAnswer) {
      onAnswer({
        response: selectedAnswer,
        notes: notes || undefined,
        evidence: uploadedFile || undefined
      });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleSuggestionAccepted = (suggestion: { response: string; confidence: number; rationale: string }) => {
    setSelectedAnswer(suggestion.response);
    // Auto-save the suggestion
    onAnswer({
      response: suggestion.response,
      notes: notes || undefined,
      evidence: uploadedFile || undefined
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="outline" className="text-xs">
                Question {questionNumber} of {totalQuestions}
              </Badge>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs text-sm">{reference}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <CardTitle className="text-lg leading-relaxed">{question}</CardTitle>
            <p className="text-sm text-muted-foreground mt-2">{reference}</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* AI Smart Suggestions */}
        {enableAISuggestions && questionId && (
          <SmartAnswerSuggestions
            question={question}
            questionId={questionId}
            pastAnswers={pastAnswers}
            evidence={evidence}
            onSuggestionAccepted={handleSuggestionAccepted}
            disabled={!!selectedAnswer} // Disable if user has already answered
          />
        )}

        {/* Linked Evidence */}
        {questionId && (
          <LinkedEvidence
            questionId={questionId}
            questionText={question}
            onEvidenceSelect={(evidenceId) => {
              // Handle evidence selection - could open evidence detail modal
              console.log('Selected evidence:', evidenceId);
            }}
            showSimilar={true}
            maxItems={3}
          />
        )}

        {/* Answer Options */}
        <div>
          <Label className="text-sm font-medium mb-3 block">Response</Label>
          <RadioGroup value={selectedAnswer} onValueChange={(value) => {
            setSelectedAnswer(value);
            // Save response immediately when user makes selection
            onAnswer({
              response: value,
              notes: notes || undefined,
              evidence: uploadedFile || undefined
            });
          }}>
            <div className="space-y-3">
              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <RadioGroupItem value="yes" id="yes" />
                <Label htmlFor="yes" className="flex-1 cursor-pointer">
                  <span className="font-medium text-success">Yes</span>
                  <span className="block text-sm text-muted-foreground">Fully implemented and documented</span>
                </Label>
              </div>
              
              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <RadioGroupItem value="partial" id="partial" />
                <Label htmlFor="partial" className="flex-1 cursor-pointer">
                  <span className="font-medium text-accent">Partial</span>
                  <span className="block text-sm text-muted-foreground">Partially implemented, needs improvement</span>
                </Label>
              </div>
              
              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <RadioGroupItem value="no" id="no" />
                <Label htmlFor="no" className="flex-1 cursor-pointer">
                  <span className="font-medium text-destructive">No</span>
                  <span className="block text-sm text-muted-foreground">Not implemented or non-compliant</span>
                </Label>
              </div>
            </div>
          </RadioGroup>
        </div>

        {/* Notes Section */}
        <div className="space-y-2">
          <Label htmlFor="notes" className="text-sm font-medium">
            Additional Notes (Optional)
          </Label>
          <Textarea
            id="notes"
            placeholder="Provide context, explanations, or details about your implementation..."
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              // Save notes immediately when user types
              if (selectedAnswer) {
                onAnswer({
                  response: selectedAnswer,
                  notes: e.target.value || undefined,
                  evidence: uploadedFile || undefined
                });
              }
            }}
            rows={3}
          />
        </div>

        {/* Evidence Upload */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Supporting Evidence (Optional)</Label>
          <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={handleFileUpload}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
            />
            <Label htmlFor="file-upload" className="cursor-pointer">
              {uploadedFile ? (
                <div className="flex items-center justify-center gap-2 text-sm">
                  <FileText className="h-4 w-4" />
                  <span>{uploadedFile.name}</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload supporting documents
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PDF, DOC, DOCX, JPG, PNG, TXT up to 10MB
                  </p>
                </div>
              )}
            </Label>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={onPrevious}
            disabled={!canGoPrevious}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                handleSubmit();
                onSaveAndExit?.();
              }}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              Save & Exit
            </Button>
            
            <Button
              onClick={() => {
                handleSubmit();
                onNext?.();
              }}
              disabled={!selectedAnswer || !canGoNext}
              className="gap-2"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}