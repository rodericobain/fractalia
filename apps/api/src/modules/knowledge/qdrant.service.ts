import { Injectable } from '@nestjs/common';

@Injectable()
export class QdrantService {
  private readonly baseUrl = process.env.QDRANT_URL ?? 'http://localhost:6333';
  private readonly collection = 'fractal_knowledge_chunks';

  async upsertChunk(chunkId: string, content: string, metadata: Record<string, unknown>) {
    const vector = this.textToVector(content, 32);

    await this.ensureCollection(32);

    await fetch(`${this.baseUrl}/collections/${this.collection}/points?wait=true`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        points: [
          {
            id: chunkId,
            vector,
            payload: {
              content,
              ...metadata
            }
          }
        ]
      })
    }).catch(() => undefined);
  }

  private async ensureCollection(vectorSize: number) {
    await fetch(`${this.baseUrl}/collections/${this.collection}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        vectors: {
          size: vectorSize,
          distance: 'Cosine'
        }
      })
    }).catch(() => undefined);
  }

  private textToVector(text: string, size: number): number[] {
    const vector = new Array<number>(size).fill(0);
    for (let i = 0; i < text.length; i += 1) {
      vector[i % size] += text.charCodeAt(i) / 255;
    }
    return vector.map((value) => Number(value.toFixed(6)));
  }
}
