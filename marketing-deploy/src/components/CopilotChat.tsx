import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAIService } from "@/hooks/useAIService";
import { useEvidence } from "@/hooks/useEvidence";
import { useTasks } from "@/hooks/useTasks";
import { useRiskAssessments } from "@/hooks/useRiskAssessments";
import { useReports } from "@/hooks/useReports";
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  Loader2,
  Sparkles,
  FileText,
  CheckSquare,
  Shield,
  BarChart3,
  X,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Copy,
  ExternalLink
} from "lucide-react";

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Array<{
    type: 'evidence' | 'task' | 'assessment' | 'report';
    id: string;
    title: string;
    url: string;
  }>;
  suggestions?: string[];
}

interface CopilotChatProps {
  onSourceClick?: (source: { type: string; id: string; title: string; url: string }) => void;
  disabled?: boolean;
  maxHeight?: string;
}

export function CopilotChat({ 
  onSourceClick, 
  disabled = false,
  maxHeight = "400px"
}: CopilotChatProps) {
  const { generateSmartSuggestion, loading: aiLoading } = useAIService();
  const { evidence } = useEvidence();
  const { tasks } = useTasks();
  const { assessments } = useRiskAssessments();
  const { reports } = useReports();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: "Hello! I'm your HIPAA compliance assistant. I can help you find information, answer questions about your compliance data, and provide insights. What would you like to know?",
      timestamp: new Date(),
      suggestions: [
        "Show me my recent risk assessments",
        "What tasks are overdue?",
        "Find evidence related to security policies",
        "Generate a compliance summary"
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || disabled || isProcessing) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsProcessing(true);
    setIsTyping(true);

    try {
      // Generate AI response
      const response = await generateAIResponse(inputMessage.trim());
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.content,
        timestamp: new Date(),
        sources: response.sources,
        suggestions: response.suggestions
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: "I'm sorry, I encountered an error processing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
      setIsTyping(false);
    }
  };

  const generateAIResponse = async (query: string) => {
    // Analyze the query to understand what the user is asking for
    const analysisPrompt = `Analyze this user query: "${query}". What type of information are they looking for? Consider HIPAA compliance context.`;
    
    const analysis = await generateSmartSuggestion(
      analysisPrompt,
      'query_analysis',
      {},
      []
    );

    // Generate contextual response based on available data
    const response = await generateContextualResponse(query, analysis);
    
    return response;
  };

  const generateContextualResponse = async (query: string, analysis: any) => {
    const queryLower = query.toLowerCase();
    let content = "";
    let sources: ChatMessage['sources'] = [];
    let suggestions: string[] = [];

    // Check for specific data requests
    if (queryLower.includes('risk assessment') || queryLower.includes('assessment')) {
      const recentAssessments = assessments.slice(0, 3);
      content = `I found ${assessments.length} risk assessments in your system. Here are the most recent ones:`;
      
      sources = recentAssessments.map(assessment => ({
        type: 'assessment' as const,
        id: assessment.id,
        title: assessment.title,
        url: `/risk-assessments`
      }));

      suggestions = [
        "Show me assessment details",
        "What's my compliance score?",
        "Find gaps in my assessments"
      ];
    } else if (queryLower.includes('task') || queryLower.includes('overdue')) {
      const overdueTasks = tasks.filter(t => 
        t.status !== 'completed' && 
        t.due_date && 
        new Date(t.due_date) < new Date()
      );
      
      content = `I found ${tasks.length} total tasks, with ${overdueTasks.length} overdue. Here are the critical ones:`;
      
      sources = overdueTasks.slice(0, 3).map(task => ({
        type: 'task' as const,
        id: task.id,
        title: task.title,
        url: `/tasks`
      }));

      suggestions = [
        "Show all overdue tasks",
        "What tasks are high priority?",
        "Create a new task"
      ];
    } else if (queryLower.includes('evidence') || queryLower.includes('document')) {
      const recentEvidence = evidence.slice(0, 3);
      content = `I found ${evidence.length} evidence items in your system. Here are the most recent:`;
      
      sources = recentEvidence.map(item => ({
        type: 'evidence' as const,
        id: item.id,
        title: item.title,
        url: `/evidence/${item.id}`
      }));

      suggestions = [
        "Find security policy evidence",
        "Show training documents",
        "Upload new evidence"
      ];
    } else if (queryLower.includes('report') || queryLower.includes('summary')) {
      const recentReports = reports.slice(0, 3);
      content = `I found ${reports.length} reports in your system. Here are the most recent:`;
      
      sources = recentReports.map(report => ({
        type: 'report' as const,
        id: report.id,
        title: report.title,
        url: `/reports`
      }));

      suggestions = [
        "Generate a new report",
        "Show compliance summary",
        "Export all reports"
      ];
    } else if (queryLower.includes('compliance') || queryLower.includes('score')) {
      const completedAssessments = assessments.filter(a => a.status === 'completed');
      const avgScore = completedAssessments.length > 0 
        ? Math.round(completedAssessments.reduce((sum, a) => sum + (a.risk_score || 0), 0) / completedAssessments.length)
        : 0;
      
      content = `Your current compliance score is ${avgScore}% based on ${completedAssessments.length} completed assessments. `;
      
      if (avgScore >= 80) {
        content += "Great job! You're maintaining strong compliance.";
      } else if (avgScore >= 60) {
        content += "You're doing well, but there's room for improvement.";
      } else {
        content += "There are several areas that need attention to improve compliance.";
      }

      suggestions = [
        "Show detailed compliance breakdown",
        "What areas need improvement?",
        "Generate improvement plan"
      ];
    } else {
      // General response
      content = `I understand you're asking about "${query}". I can help you with:`;
      
      suggestions = [
        "Show my compliance status",
        "Find overdue tasks",
        "Search for specific evidence",
        "Generate a compliance report"
      ];
    }

    return { content, sources, suggestions };
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
    inputRef.current?.focus();
  };

  const handleSourceClick = (source: ChatMessage['sources'][0]) => {
    if (onSourceClick) {
      onSourceClick(source);
    }
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        type: 'assistant',
        content: "Hello! I'm your HIPAA compliance assistant. I can help you find information, answer questions about your compliance data, and provide insights. What would you like to know?",
        timestamp: new Date(),
        suggestions: [
          "Show me my recent risk assessments",
          "What tasks are overdue?",
          "Find evidence related to security policies",
          "Generate a compliance summary"
        ]
      }
    ]);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'evidence': return FileText;
      case 'task': return CheckSquare;
      case 'assessment': return Shield;
      case 'report': return BarChart3;
      default: return FileText;
    }
  };

  if (disabled) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            Compliance Assistant
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={clearChat}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Messages */}
        <ScrollArea className="h-96 px-4">
          <div className="space-y-4 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.type === 'assistant' && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                )}
                
                <div className={`max-w-[80%] ${message.type === 'user' ? 'order-first' : ''}`}>
                  <div
                    className={`p-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    
                    {/* Sources */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-medium opacity-70">Sources:</p>
                        <div className="space-y-1">
                          {message.sources.map((source, index) => {
                            const SourceIcon = getTypeIcon(source.type);
                            return (
                              <div
                                key={index}
                                className="flex items-center gap-2 p-2 bg-background/50 rounded text-xs cursor-pointer hover:bg-background/80 transition-colors"
                                onClick={() => handleSourceClick(source)}
                              >
                                <SourceIcon className="h-3 w-3" />
                                <span className="flex-1 truncate">{source.title}</span>
                                <ExternalLink className="h-3 w-3" />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs opacity-70">
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyMessage(message.content)}
                          className="h-6 w-6 p-0"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        {message.type === 'assistant' && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                            >
                              <ThumbsUp className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                            >
                              <ThumbsDown className="h-3 w-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {message.suggestions.map((suggestion, index) => (
                        <Button
                          key={index}
                          size="sm"
                          variant="outline"
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="text-xs h-7"
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>

                {message.type === 'user' && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="border-t p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask me anything about your compliance data..."
              className="flex-1"
              disabled={isProcessing}
            />
            <Button
              type="submit"
              disabled={!inputMessage.trim() || isProcessing}
              className="gap-2"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
