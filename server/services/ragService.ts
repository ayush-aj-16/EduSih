import { dbStore, StoreDocumentChunk, StoreMaterial } from '../config/db';
import { generateEmbedding, cosineSimilarity } from './embeddingService';

export interface RetrievedContext {
  chunk: StoreDocumentChunk;
  similarity: number;
  sourceDocTitle: string;
}

// Clean and extract text from raw file data or text stream
export function cleanAndExtractText(content: string | Buffer, filename: string): string {
  if (typeof content === 'string') {
    return content.replace(/\r\n/g, '\n').trim();
  }

  // If buffer, attempt string decoding and basic ASCII/UTF-8 extraction
  const str = content.toString('utf-8');
  // Strip null bytes and non-printable control chars except newlines and tabs
  return str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ').replace(/\s+/g, ' ').trim();
}

// Chunk text into semantic segments with overlap
export function chunkText(text: string, chunkSizeWords = 150, overlapWords = 30): Array<{ content: string; wordCount: number }> {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= chunkSizeWords) {
    return [{ content: text, wordCount: words.length }];
  }

  const chunks: Array<{ content: string; wordCount: number }> = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + chunkSizeWords, words.length);
    const chunkWords = words.slice(start, end);
    chunks.push({
      content: chunkWords.join(' '),
      wordCount: chunkWords.length,
    });
    if (end >= words.length) break;
    start += chunkSizeWords - overlapWords;
  }

  return chunks;
}

// Process document: chunk, embed, and store
export async function processDocumentPipeline(
  materialId: string,
  title: string,
  rawContent: string | Buffer,
  filename: string,
  uploadedBy: string
): Promise<StoreMaterial> {
  const cleanedText = cleanAndExtractText(rawContent, filename);
  const rawChunks = chunkText(cleanedText);

  // Generate chunks with embeddings
  const generatedChunks: StoreDocumentChunk[] = [];
  for (let i = 0; i < rawChunks.length; i++) {
    const c = rawChunks[i];
    const embedding = await generateEmbedding(c.content);
    const chunkObj: StoreDocumentChunk = {
      chunkId: `chk_${materialId}_${i + 1}`,
      documentId: materialId,
      content: c.content,
      embedding,
      metadata: {
        pageNumber: Math.floor(i / 2) + 1,
        section: `Section ${i + 1}`,
        wordCount: c.wordCount,
      },
    };
    generatedChunks.push(chunkObj);
    dbStore.chunks.push(chunkObj);
  }

  const newMaterial: StoreMaterial = {
    _id: materialId,
    title: title || filename.replace(/\.[^/.]+$/, ''),
    fileName: filename,
    fileType: filename.endsWith('.pdf') ? 'application/pdf' : filename.endsWith('.docx') ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : filename.endsWith('.pptx') ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation' : 'text/plain',
    uploadedBy,
    textContent: cleanedText.slice(0, 5000), // sample snapshot
    chunksCount: generatedChunks.length,
    processingStatus: 'Completed',
    createdAt: new Date().toISOString(),
  };

  dbStore.materials.unshift(newMaterial);
  return newMaterial;
}

// Semantic RAG retrieval for a query
export async function retrieveRelevantChunks(
  query: string,
  documentId?: string,
  topK = 4
): Promise<RetrievedContext[]> {
  const queryEmbedding = await generateEmbedding(query);

  let candidateChunks = dbStore.chunks;
  if (documentId && documentId !== 'all') {
    candidateChunks = candidateChunks.filter(c => c.documentId === documentId);
  }

  const scored = candidateChunks.map(chunk => {
    const sim = cosineSimilarity(queryEmbedding, chunk.embedding);
    const doc = dbStore.materials.find(m => m._id === chunk.documentId);
    return {
      chunk,
      similarity: sim,
      sourceDocTitle: doc ? doc.title : 'Official Document',
    };
  });

  // Sort descending by similarity
  scored.sort((a, b) => b.similarity - a.similarity);
  return scored.slice(0, topK);
}
