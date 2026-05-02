import { describe, it, expect, vi } from 'vitest';
import { analyzeStationReadiness } from '../services/aiService';

// Mock the Firebase App and Vertex AI SDK
vi.mock('../services/firebaseService', () => ({
  app: { name: 'mock-app' }
}));

vi.mock('@firebase/vertexai-preview', () => ({
  getVertexAI: vi.fn(),
  getGenerativeModel: vi.fn(() => ({
    generateContent: vi.fn(() => Promise.resolve({
      response: {
        text: () => "AI-DRIVEN-ADVICE: Strategic shift recommended."
      }
    }))
  }))
}));

describe('aiService Intelligence Verification', () => {
  it('successfully generates tactical recommendations from station telemetry', async () => {
    const mockStations = [
      { id: 'test', name: 'Test Station', capacity: 10, assigned: [] }
    ];
    
    const result = await analyzeStationReadiness(mockStations);
    expect(result.recommendation).toContain('Strategic shift recommended');
  });

  it('provides a fallback recommendation if the AI service is unreachable', async () => {
    // Force a failure by providing bad data
    const result = await analyzeStationReadiness(null);
    expect(result.recommendation).toBeDefined();
    expect(typeof result.recommendation).toBe('string');
  });
});
