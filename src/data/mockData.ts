export type MessageRole = 'ai' | 'user';

export interface StatCard {
  label: string;
  value: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  statCards?: StatCard[];
  postContent?: string;
  showActions?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  active?: boolean;
}

export interface ChatGroup {
  label: string;
  sessions: ChatSession[];
}

export const chatGroups: ChatGroup[] = [
  {
    label: 'Today',
    sessions: [
      { id: '1', title: 'Market Trends Analysis', active: true },
      { id: '2', title: 'Email Draft: Client Kickoff' },
    ],
  },
  {
    label: 'Yesterday',
    sessions: [
      { id: '3', title: 'JS Framework Comparison' },
      { id: '4', title: 'Project Roadmap Planning' },
    ],
  },
  {
    label: 'Last 7 Days',
    sessions: [
      { id: '5', title: 'Travel Itinerary: Tokyo' },
      { id: '6', title: 'Fitness Plan Q3' },
    ],
  },
];

export const messages: Message[] = [
  {
    id: 'msg-1',
    role: 'ai',
    content:
      "Hello Alex! I've analyzed the latest market trends for renewable energy as you requested. Solar and wind capacity continued to grow by 15% in the last quarter. Would you like to see a breakdown by region or technology type?",
    timestamp: '10:24 AM',
  },
  {
    id: 'msg-2',
    role: 'user',
    content:
      "That's great. Let's focus on technology type, specifically comparing utility-scale PV and offshore wind projects in Northern Europe.",
    timestamp: '10:25 AM',
  },
  {
    id: 'msg-3',
    role: 'ai',
    showActions: true,
    content:
      'In Northern Europe, offshore wind is currently outpacing utility-scale PV in terms of total investment value, though PV has a higher count of individual projects.',
    timestamp: '10:26 AM',
    statCards: [
      { label: 'Offshore Wind', value: '+22% YoY' },
      { label: 'Utility-Scale PV', value: '+12% YoY' },
    ],
    postContent:
      'The North Sea remains the primary hub for offshore wind, while PV is seeing unexpected growth in Southern Sweden and Denmark due to improved panel efficiency in low-light conditions.',
  },
];

export const activeChat = {
  title: 'Market Trends Analysis',
};

export const currentUser = {
  name: 'Alex Rivera',
  plan: 'Pro Plan',
  avatar: '/images/avatar-alex.jpg',
};
