// Simple embedding service for semantic similarity
// In production, this would use a proper embedding model like OpenAI's text-embedding-ada-002

export interface EmbeddingVector {
  id: string;
  text: string;
  vector: number[];
  type: 'question' | 'evidence';
  metadata?: {
    questionId?: string;
    evidenceId?: string;
    category?: string;
    tags?: string[];
  };
}

export interface SimilarityResult {
  id: string;
  text: string;
  similarity: number;
  type: 'question' | 'evidence';
  metadata?: any;
}

class EmbeddingService {
  private static instance: EmbeddingService;
  private embeddings: Map<string, EmbeddingVector> = new Map();

  private constructor() {}

  public static getInstance(): EmbeddingService {
    if (!EmbeddingService.instance) {
      EmbeddingService.instance = new EmbeddingService();
    }
    return EmbeddingService.instance;
  }

  /**
   * Create a simple text embedding using basic text processing
   * In production, this would call an embedding API
   */
  private createSimpleEmbedding(text: string): number[] {
    // Simple TF-IDF-like embedding for demonstration
    // In production, use OpenAI's text-embedding-ada-002 or similar
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2);
    
    // Create a simple bag-of-words vector
    const wordCounts = new Map<string, number>();
    words.forEach(word => {
      wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
    });

    // Convert to normalized vector
    const vector = Array.from(wordCounts.values());
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return magnitude > 0 ? vector.map(val => val / magnitude) : vector;
  }

  /**
   * Add a text item to the embedding store
   */
  public addEmbedding(
    id: string, 
    text: string, 
    type: 'question' | 'evidence', 
    metadata?: any
  ): void {
    const vector = this.createSimpleEmbedding(text);
    this.embeddings.set(id, {
      id,
      text,
      vector,
      type,
      metadata
    });
  }

  /**
   * Find similar items based on text similarity
   */
  public findSimilar(
    queryText: string, 
    targetType: 'question' | 'evidence',
    limit: number = 5,
    threshold: number = 0.3
  ): SimilarityResult[] {
    const queryVector = this.createSimpleEmbedding(queryText);
    const results: SimilarityResult[] = [];

    for (const [id, embedding] of this.embeddings.entries()) {
      if (embedding.type === targetType) {
        const similarity = this.calculateCosineSimilarity(queryVector, embedding.vector);
        
        if (similarity >= threshold) {
          results.push({
            id: embedding.id,
            text: embedding.text,
            similarity,
            type: embedding.type,
            metadata: embedding.metadata
          });
        }
      }
    }

    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Get all embeddings of a specific type
   */
  public getEmbeddingsByType(type: 'question' | 'evidence'): EmbeddingVector[] {
    return Array.from(this.embeddings.values()).filter(emb => emb.type === type);
  }

  /**
   * Remove an embedding by ID
   */
  public removeEmbedding(id: string): void {
    this.embeddings.delete(id);
  }

  /**
   * Clear all embeddings
   */
  public clearEmbeddings(): void {
    this.embeddings.clear();
  }

  /**
   * Get embedding count
   */
  public getEmbeddingCount(): number {
    return this.embeddings.size;
  }
}

export const embeddingService = EmbeddingService.getInstance();
export default embeddingService;
