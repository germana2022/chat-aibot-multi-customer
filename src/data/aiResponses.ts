/**
 * Pre-defined AI Response Templates
 * Used by AIService to generate realistic chat responses
 */

export const AI_RESPONSES = [
  "That's a great question! Let me help you with that. Based on my analysis, here's what I found...",
  "I understand what you're looking for. Here's my detailed response to your query...",
  "Excellent point! Let me break this down for you in a clear and concise way...",
  "Based on your request, I've gathered the following information that should help...",
  "That's an interesting perspective! Here's what I think about that...",
  "I can definitely assist with that. Let me provide you with a comprehensive answer...",
  "Great question! Here's a detailed explanation that covers all the key points...",
  "I've analyzed your request and here's what you need to know...",
  "Let me walk you through this step by step to make it crystal clear...",
  "That's a common question, and I'm happy to explain. Here's the breakdown...",
  "I appreciate you asking that. Allow me to provide a thorough response...",
  "Perfect! I have just the information you need. Here's what I found...",
  "That's definitely something worth exploring. Let me share my insights...",
  "I can help with that! Here's a comprehensive answer to your question...",
  "Interesting query! Based on my knowledge, here's what I can tell you...",
  "Let me clarify that for you. Here's a detailed explanation...",
  "I understand your concern. Here's how I would approach this...",
  "Great timing for this question! Here's what you should know...",
  "I've got you covered. Let me provide a clear and helpful response...",
  "That's a valuable question. Here's my detailed analysis...",
  "Absolutely! I can explain that. Here's what's important to understand...",
  "I see where you're coming from. Let me address that comprehensively...",
  "Perfect question! Here's everything you need to know about this topic...",
  "I'm glad you asked! Here's a thorough explanation that should help...",
  "Let me share some insights that directly address your query...",
  "That's worth discussing! Here's my perspective on this matter...",
  "I can provide clarity on that. Here's a structured response...",
  "Excellent! Let me give you a complete answer with all relevant details...",
  "I understand exactly what you need. Here's my comprehensive response...",
  "That's a smart question! Let me explain this in a way that makes sense...",
];

export const AI_RESPONSES_WITH_STATS = [
  {
    content: "Here's an overview of the key metrics for your query:",
    statCards: [
      { label: "Success Rate", value: "94.2%" },
      { label: "Response Time", value: "1.2s" },
      { label: "Accuracy", value: "98.7%" },
    ],
    postContent: "These metrics indicate excellent performance across all parameters.",
  },
  {
    content: "I've analyzed the data and here are the results:",
    statCards: [
      { label: "Total Items", value: "1,247" },
      { label: "Growth", value: "+23%" },
      { label: "Active Users", value: "892" },
    ],
    postContent: "The trend shows strong positive momentum in all categories.",
  },
  {
    content: "Based on your request, here's the performance breakdown:",
    statCards: [
      { label: "Completion", value: "87%" },
      { label: "Efficiency", value: "High" },
      { label: "Status", value: "Active" },
    ],
    postContent: "Overall, the results exceed expectations across all metrics.",
  },
];

/**
 * Get a random AI response (text only)
 */
export function getRandomResponse(): string {
  const randomIndex = Math.floor(Math.random() * AI_RESPONSES.length);
  return AI_RESPONSES[randomIndex];
}

/**
 * Get a random AI response with stats (occasionally)
 */
export function getRandomResponseWithStats(): { content: string; statCards?: any[]; postContent?: string } {
  // 20% chance of returning a response with stats
  const includeStats = Math.random() < 0.2;
  
  if (includeStats) {
    const randomIndex = Math.floor(Math.random() * AI_RESPONSES_WITH_STATS.length);
    return AI_RESPONSES_WITH_STATS[randomIndex];
  }
  
  return { content: getRandomResponse() };
}
