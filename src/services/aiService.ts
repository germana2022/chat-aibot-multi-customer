import { getRandomResponseWithStats } from '../data/aiResponses';

/**
 * AI Service - Simulates AI responses
 * Returns random responses with realistic delays
 */
export class AIService {
  private static lastResponse: string = '';

  /**
   * Generate AI response with simulated processing delay
   * @param _userMessage - User's message (for potential context-aware responses)
   * @returns AI response with optional stat cards
   */
  static async generateResponse(_userMessage: string): Promise<{
    content: string;
    statCards?: any[];
    postContent?: string;
  }> {
    // Simulate AI processing delay (500ms - 1500ms)
    const delay = Math.floor(Math.random() * 1000) + 500;
    await new Promise(resolve => setTimeout(resolve, delay));

    // Get response (with occasional stats)
    let response = getRandomResponseWithStats();

    // Ensure we don't repeat the exact same response twice in a row
    while (response.content === this.lastResponse && Math.random() > 0.3) {
      response = getRandomResponseWithStats();
    }

    this.lastResponse = response.content;
    return response;
  }

  /**
   * Generate a quick response (for testing)
   */
  static async generateQuickResponse(): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return "This is a quick test response.";
  }

  /**
   * Reset the service state (for testing)
   */
  static reset(): void {
    this.lastResponse = '';
  }
}
