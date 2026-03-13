import type { JSX } from 'preact';
import { route } from 'preact-router';
import type { Conversation } from '../../types/chat.types';
import { ConversationService } from '../../services/conversationService';
import { useAuth } from '../../contexts/AuthContext';
import PlusIcon from '../../assets/icons/plus.svg?react';
import ChatBubbleIcon from '../../assets/icons/chat-bubble.svg?react';
import SettingsIcon from '../../assets/icons/settings.svg?react';
import LogoutIcon from '../../assets/icons/thumbs-down.svg?react';
import styles from './Sidebar.module.css';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId?: string;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation?: (id: string) => void;
}

export function Sidebar({ 
  conversations, 
  activeConversationId,
  onNewChat, 
  onSelectConversation,
}: SidebarProps): JSX.Element {
  const { userSession, logout } = useAuth();

  const handleLogout = async () => {
    if (userSession) {
      try {
        // Clear user conversations before logout
        await ConversationService.clearUserConversations(
          userSession.user.id, 
          userSession.user.customerId
        );
      } catch (error) {
        console.error('Failed to clear conversations:', error);
      }
    }
    
    await logout();
    route('/');
  };

  // Group conversations by time
  const grouped = ConversationService.groupConversationsByTime(conversations);
  
  const groups = [
    { label: 'Today', conversations: grouped.today },
    { label: 'Yesterday', conversations: grouped.yesterday },
    { label: 'Last 7 Days', conversations: grouped.lastWeek },
    { label: 'Older', conversations: grouped.older },
  ].filter(g => g.conversations.length > 0);

  return (
    <aside class={styles.sidebar}>
      {/* New Chat Button */}
      <button class={styles.newChatBtn} onClick={onNewChat}>
        <PlusIcon class={styles.newChatIcon} />
        New Chat
      </button>

      {/* Chat History */}
      <nav class={styles.historyList}>
        {groups.length === 0 && (
          <div style={{ padding: '16px', textAlign: 'center', color: '#999', fontSize: '14px' }}>
            No conversations yet
          </div>
        )}
        
        {groups.map((group) => (
          <div key={group.label} class={styles.historyGroup}>
            <span class={styles.groupLabel}>{group.label}</span>
            <div class={styles.groupItems}>
              {group.conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  class={`${styles.chatItem} ${conversation.id === activeConversationId ? styles.chatItemActive : ''}`}
                  onClick={() => onSelectConversation(conversation.id)}
                >
                  <ChatBubbleIcon
                    class={`${styles.chatItemIcon} ${
                      conversation.id === activeConversationId 
                        ? styles.chatItemIconActive 
                        : styles.chatItemIconDefault
                    }`}
                  />
                  <span
                    class={`${styles.chatItemTitle} ${
                      conversation.id === activeConversationId 
                        ? styles.chatItemTitleActive 
                        : styles.chatItemTitleDefault
                    }`}
                  >
                    {conversation.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom: Settings + User Profile */}
      <div class={styles.bottomSection}>
        <div class={styles.settingsItem}>
          <SettingsIcon class={styles.settingsIcon} />
          <span class={styles.settingsLabel}>Settings</span>
        </div>

        {userSession && (
          <div class={styles.userProfile}>
            <div class={styles.userInfo}>
              <span class={styles.userName}>{userSession.user.name}</span>
              <span class={styles.userPlan}>{userSession.customerName}</span>
            </div>
            <button 
              onClick={handleLogout}
              class={styles.logoutBtn}
              aria-label="Logout"
              title="Logout"
            >
              <LogoutIcon class={styles.moreIcon} style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
