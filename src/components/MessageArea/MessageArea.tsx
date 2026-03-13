import type { JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import type { Message } from '../../types/chat.types';
import BotAvatarIcon from '../../assets/icons/bot-avatar.svg?react';
import CopyIcon from '../../assets/icons/copy.svg?react';
import ThumbsUpIcon from '../../assets/icons/thumbs-up.svg?react';
import ThumbsDownIcon from '../../assets/icons/thumbs-down.svg?react';
import { StatCard } from '../StatCard/StatCard';
import styles from './MessageArea.module.css';

interface MessageAreaProps {
  messages: Message[];
  isLoadingResponse?: boolean;
}

export function MessageArea({ messages, isLoadingResponse = false }: MessageAreaProps): JSX.Element {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoadingResponse]);

  const formatTimestamp = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div class={styles.messageArea}>
      {messages.length === 0 && !isLoadingResponse && (
        <div style={{ textAlign: 'center', padding: '40px', 
color: '#999' }}>
          <p>Start a conversation by sending a message below.</p>
        </div>
      )}

      {messages.map((msg) => {
        if (msg.role === 'ai') {
          return (
            <div key={msg.id} class={styles.aiRow}>
              {/* Bot Avatar */}
              <div class={styles.botAvatarWrap}>
                <BotAvatarIcon class={styles.botAvatarIcon} />
              </div>

              {/* AI Content */}
              <div class={styles.aiContent}>
                {/* Bubble */}
                <div class={styles.aiBubble}>
                  <p class={styles.messageText}>{msg.content}</p>

                  {/* Stat Cards */}
                  {msg.statCards && (
                    <div class={styles.statCardsRow}>
                      {msg.statCards.map((card) => (
                        <StatCard key={card.label} label={card.label} value={card.value} />
                      ))}
                    </div>
                  )}

                  {/* Post-stat text */}
                  {msg.postContent && (
                    <p class={styles.messageText}>{msg.postContent}</p>
                  )}
                </div>

              {/* Timestamp for AI messages */}
              <span class={styles.timestamp}>{formatTimestamp(msg.timestamp)}</span>

              {/* Actions row */}
              <div class={styles.messageActions}>
                <CopyIcon class={styles.actionIcon} aria-label="Copy" />
                <ThumbsUpIcon class={styles.actionIcon} aria-label="Thumbs up" />
                <ThumbsDownIcon class={styles.actionIcon} aria-label="Thumbs down" />
              </div>
              </div>
            </div>
          );
        }

        /* User message */
        return (
          <div key={msg.id} class={styles.userRow}>
            <div class={styles.userContent}>
              <div class={styles.userBubble}>
                <p class={styles.userBubbleText}>{msg.content}</p>
              </div>
              <span class={styles.userTimestamp}>{formatTimestamp(msg.timestamp)}</span>
            </div>
            <img
              src="/images/avatar-user.jpg"
              alt="User avatar"
              class={styles.userAvatar}
            />
          </div>
        );
      })}

      {/* Loading indicator */}
      {isLoadingResponse && (
        <div class={styles.aiRow}>
          <div class={styles.botAvatarWrap}>
            <BotAvatarIcon class={styles.botAvatarIcon} />
          </div>
          <div class={styles.aiContent}>
            <div class={styles.aiBubble}>
              <div class={styles.loadingDots}>
                <span>●</span>
                <span>●</span>
                <span>●</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
