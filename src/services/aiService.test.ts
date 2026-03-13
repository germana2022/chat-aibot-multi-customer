import { describe, it, expect, beforeEach } from 'vitest';
import { AIService } from './aiService';

describe('AIService', () => {
  beforeEach(() => {
    AIService.reset();
  });

  describe('generateResponse', () => {
    it('should generate a response', async () => {
      const response = await AIService.generateResponse('Hello!');

      expect(response).toBeDefined();
      expect(response.content).toBeDefined();
      expect(typeof response.content).toBe('string');
      expect(response.content.length).toBeGreaterThan(0);
    });

    it('should include processing delay', async () => {
      const startTime = Date.now();
      await AIService.generateResponse('Test message');
      const endTime = Date.now();

      const delay = endTime - startTime;
      expect(delay).toBeGreaterThanOrEqual(400); // At least 500ms minus some tolerance
    });

    it('should occasionally return responses with stat cards', async () => {
      let foundWithStats = false;

      // Try multiple times since stats are random (20% chance)
      // With realistic delays, limit attempts to stay under test timeout
      for (let i = 0; i < 10; i++) {
        const response = await AIService.generateResponse('Test');
        if (response.statCards && response.statCards.length > 0) {
          foundWithStats = true;
          expect(response.postContent).toBeDefined();
          break;
        }
      }

      // We should find at least one with stats in 10 attempts (probability > 89%)
      expect(foundWithStats).toBe(true);
    }, 15000); // Increase timeout to 15s

    it('should avoid repeating the same response consecutively', async () => {
      const response1 = await AIService.generateResponse('Test 1');
      const response2 = await AIService.generateResponse('Test 2');
      const response3 = await AIService.generateResponse('Test 3');

      // At least one should be different
      const allSame = 
        response1.content === response2.content &&
        response2.content === response3.content;

      expect(allSame).toBe(false);
    });
  });

  describe('generateQuickResponse', () => {
    it('should generate quick response for testing', async () => {
      const startTime = Date.now();
      const response = await AIService.generateQuickResponse();
      const endTime = Date.now();

      expect(response).toBe('This is a quick test response.');
      expect(endTime - startTime).toBeLessThan(200); // Should be fast
    });
  });

  describe('reset', () => {
    it('should reset service state', async () => {
      await AIService.generateResponse('Test');
      AIService.reset();

      // After reset, the service should work normally
      const response = await AIService.generateResponse('Test after reset');
      expect(response.content).toBeDefined();
    });
  });
});
