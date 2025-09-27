import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIService } from "@/hooks/useAIService";
import { useEvidence } from "@/hooks/useEvidence";
import { useTasks } from "@/hooks/useTasks";
import { useRiskAssessments } from "@/hooks/useRiskAssessments";
import { useReports } from "@/hooks/useReports";
import { 
  Search, 
  X, 
  FileText, 
  CheckSquare, 
  Shield, 
  BarChart3,
  Clock,
  User,
  ArrowRight,
  Loader2,
  Sparkles,
  Filter,
  SortAsc,
  SortDesc
} from "lucide-react";

interface SearchResult {
  id: string;
  type: 'evidence' | 'task' | 'assessment' | 'report' | 'user';
  title: string;
  description: string;
  category?: string;
  priority?: string;
  status?: string;
  relevanceScore: number;
  lastModified: string;
  url: string;
  metadata: Record<string, any>;
}

interface GlobalSearchProps {
  onResultClick?: (result: SearchResult) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function GlobalSearch({ 
  onResultClick, 
  placeholder = "Search across all content...",
  disabled = false 
}: GlobalSearchProps) {
  const { generateSmartSuggestion, loading: aiLoading } = useAIService();
  const { evidence } = useEvidence();
  const { tasks } = useTasks();
  const { assessments } = useRiskAssessments();
  const { reports } = useReports();
  
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'date' | 'type'>('relevance');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterType, setFilterType] = useState<string>('all');
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim() || disabled) return;

    setIsSearching(true);
    setShowResults(true);

    try {
      // Generate AI-powered search suggestions
      const aiSuggestion = await generateSmartSuggestion(
        `Search query: "${searchQuery}". What type of content is the user looking for?`,
        'search_query',
        {},
        []
      );

      // Combine all data sources
      const allResults: SearchResult[] = [];

      // Search evidence
      if (filterType === 'all' || filterType === 'evidence') {
        evidence.forEach(item => {
          const relevance = calculateRelevance(searchQuery, item.title, item.description || '', aiSuggestion);
          if (relevance > 0.3) {
            allResults.push({
              id: item.id,
              type: 'evidence',
              title: item.title,
              description: item.description || 'No description available',
              category: item.category,
              relevanceScore: relevance,
              lastModified: item.uploaded_at || item.created_at,
              url: `/evidence/${item.id}`,
              metadata: { fileType: item.file_type, size: item.file_size }
            });
          }
        });
      }

      // Search tasks
      if (filterType === 'all' || filterType === 'task') {
        tasks.forEach(task => {
          const relevance = calculateRelevance(searchQuery, task.title, task.description || '', aiSuggestion);
          if (relevance > 0.3) {
            allResults.push({
              id: task.id,
              type: 'task',
              title: task.title,
              description: task.description || 'No description available',
              priority: task.priority,
              status: task.status,
              relevanceScore: relevance,
              lastModified: task.created_at,
              url: `/tasks`,
              metadata: { assignedTo: task.assigned_to, dueDate: task.due_date }
            });
          }
        });
      }

      // Search assessments
      if (filterType === 'all' || filterType === 'assessment') {
        assessments.forEach(assessment => {
          const relevance = calculateRelevance(searchQuery, assessment.title, assessment.description || '', aiSuggestion);
          if (relevance > 0.3) {
            allResults.push({
              id: assessment.id,
              type: 'assessment',
              title: assessment.title,
              description: assessment.description || 'Risk assessment',
              status: assessment.status,
              relevanceScore: relevance,
              lastModified: assessment.created_at,
              url: `/risk-assessments`,
              metadata: { riskScore: assessment.risk_score, category: assessment.category }
            });
          }
        });
      }

      // Search reports
      if (filterType === 'all' || filterType === 'report') {
        reports.forEach(report => {
          const relevance = calculateRelevance(searchQuery, report.title, report.description || '', aiSuggestion);
          if (relevance > 0.3) {
            allResults.push({
              id: report.id,
              type: 'report',
              title: report.title,
              description: report.description || 'Generated report',
              category: report.type,
              relevanceScore: relevance,
              lastModified: report.created_at,
              url: `/reports`,
              metadata: { generatedBy: report.generated_by, format: report.format }
            });
          }
        });
      }

      // Sort results
      const sortedResults = sortResults(allResults, sortBy, sortOrder);
      setResults(sortedResults);

    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const calculateRelevance = (query: string, title: string, description: string, aiSuggestion: any): number => {
    const queryLower = query.toLowerCase();
    const titleLower = title.toLowerCase();
    const descLower = description.toLowerCase();

    let score = 0;

    // Title exact match
    if (titleLower.includes(queryLower)) {
      score += 0.8;
    }

    // Description match
    if (descLower.includes(queryLower)) {
      score += 0.4;
    }

    // Word boundary matches
    const queryWords = queryLower.split(' ').filter(w => w.length > 2);
    queryWords.forEach(word => {
      if (titleLower.includes(word)) score += 0.3;
      if (descLower.includes(word)) score += 0.1;
    });

    // AI suggestion boost
    if (aiSuggestion?.confidence > 0.7) {
      score += 0.2;
    }

    return Math.min(1, score);
  };

  const sortResults = (results: SearchResult[], sortBy: string, order: string): SearchResult[] => {
    return [...results].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'relevance':
          comparison = a.relevanceScore - b.relevanceScore;
          break;
        case 'date':
          comparison = new Date(a.lastModified).getTime() - new Date(b.lastModified).getTime();
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        default:
          comparison = a.relevanceScore - b.relevanceScore;
      }

      return order === 'asc' ? comparison : -comparison;
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'evidence': return FileText;
      case 'task': return CheckSquare;
      case 'assessment': return Shield;
      case 'report': return BarChart3;
      case 'user': return User;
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
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  const handleResultClick = (result: SearchResult) => {
    if (onResultClick) {
      onResultClick(result);
    }
    setShowResults(false);
    setQuery("");
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setShowResults(false);
  };

  if (disabled) {
    return null;
  }

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl">
      <form onSubmit={handleSearch} className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="pl-10 pr-20 h-12 text-base"
            disabled={isSearching}
          />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSearch}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
            <Button
              type="submit"
              size="sm"
              disabled={!query.trim() || isSearching}
              className="h-8 px-3"
            >
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </form>

      {/* Search Results */}
      {showResults && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 max-h-96 overflow-y-auto">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">
                {isSearching ? 'Searching...' : `${results.length} results found`}
              </CardTitle>
              {results.length > 0 && (
                <div className="flex items-center gap-2">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="text-xs border rounded px-2 py-1"
                  >
                    <option value="all">All Types</option>
                    <option value="evidence">Evidence</option>
                    <option value="task">Tasks</option>
                    <option value="assessment">Assessments</option>
                    <option value="report">Reports</option>
                  </select>
                  <select
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [sort, order] = e.target.value.split('-');
                      setSortBy(sort as any);
                      setSortOrder(order as any);
                    }}
                    className="text-xs border rounded px-2 py-1"
                  >
                    <option value="relevance-desc">Most Relevant</option>
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="type-asc">By Type</option>
                  </select>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isSearching ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-1">
                {results.map((result) => {
                  const TypeIcon = getTypeIcon(result.type);
                  
                  return (
                    <div
                      key={result.id}
                      className="p-3 hover:bg-muted/50 cursor-pointer border-b last:border-b-0 transition-colors"
                      onClick={() => handleResultClick(result)}
                    >
                      <div className="flex items-start gap-3">
                        <TypeIcon className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-sm truncate">{result.title}</h4>
                            <Badge className={`text-xs ${getTypeColor(result.type)}`}>
                              {result.type}
                            </Badge>
                            {result.priority && (
                              <Badge className={`text-xs ${getPriorityColor(result.priority)}`}>
                                {result.priority}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                            {result.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(result.lastModified).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Sparkles className="h-3 w-3" />
                              {Math.round(result.relevanceScore * 100)}% match
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : query && !isSearching ? (
              <div className="p-6 text-center text-muted-foreground">
                <Search className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No results found for "{query}"</p>
                <p className="text-xs mt-1">Try different keywords or check your spelling</p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
