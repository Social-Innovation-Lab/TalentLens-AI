import { openai } from "../openai";

// Cache for embeddings to avoid redundant API calls
const embeddingCache = new Map<string, number[]>();

export async function generateEmbeddings(text: string): Promise<number[]> {
  // Create a simple hash of the text for caching
  const textHash = createSimpleHash(text);
  
  if (embeddingCache.has(textHash)) {
    return embeddingCache.get(textHash)!;
  }

  try {
    // Clean and truncate text if too long
    const cleanText = text.substring(0, 8000); // OpenAI embedding limit

    const response = await openai.embeddings.create({
      model: "text-embedding-3-small", // Cost-effective choice
      input: cleanText,
    });

    const embeddings = response.data[0].embedding;
    
    // Cache the result
    embeddingCache.set(textHash, embeddings);
    
    return embeddings;
  } catch (error) {
    console.error('Error generating embeddings:', error);
    // Return zero vector as fallback
    return new Array(1536).fill(0); // text-embedding-3-small produces 1536-dimensional vectors
  }
}

export function calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
  if (vectorA.length !== vectorB.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    normA += vectorA[i] * vectorA[i];
    normB += vectorB[i] * vectorB[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function generateChunkEmbeddings(text: string, chunkSize: number = 500): Promise<{ chunk: string; embeddings: number[] }[]> {
  const chunks = chunkText(text, chunkSize);
  const results = [];

  for (const chunk of chunks) {
    if (chunk.trim().length > 50) { // Only process substantial chunks
      const embeddings = await generateEmbeddings(chunk);
      results.push({ chunk, embeddings });
    }
  }

  return results;
}

function chunkText(text: string, chunkSize: number): string[] {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const sentence of sentences) {
    if (currentChunk.length + sentence.length > chunkSize && currentChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += (currentChunk ? '. ' : '') + sentence;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

function createSimpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString();
}

// Clear cache periodically to prevent memory leaks
setInterval(() => {
  if (embeddingCache.size > 1000) {
    embeddingCache.clear();
  }
}, 60 * 60 * 1000); // Clear every hour if cache is large
