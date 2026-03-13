import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import AttachmentIcon from '../../assets/icons/attachment.svg?react';
import SendMicIcon from '../../assets/icons/send-mic.svg?react';
import InfoIcon from '../../assets/icons/info.svg?react';
import styles from './MessageInput.module.css';

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled = false }: MessageInputProps): JSX.Element {
  const [value, setValue] = useState('');

  const handleSend = () => {
    const trimmed = value.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setValue('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div class={styles.inputSection}>
      {/* Input Bar */}
      <div class={styles.inputBar}>
        <button class={styles.attachBtn} aria-label="Attach file" disabled={disabled}>
          <AttachmentIcon class={styles.attachIcon} />
        </button>

        <textarea
          class={styles.inputField}
          placeholder={disabled ? "Waiting for response..." : "Message AI Assistant..."}
          value={value}
          rows={1}
          onInput={(e) => setValue((e.target as HTMLTextAreaElement).value)}
          onKeyDown={handleKeyDown}
          aria-label="Message input"
          disabled={disabled}
        />

        <button 
          class={styles.sendBtn} 
          aria-label="Send message"
          onClick={handleSend}
          disabled={disabled || !value.trim()}
        >
          <SendMicIcon class={styles.sendIcon} />
        </button>
      </div>

      {/* Footer Row */}
      <div class={styles.footerRow}>
        <div class={styles.disclaimer}>
          <InfoIcon class={styles.infoIcon} />
          <span class={styles.disclaimerText}>AI can make mistakes. Verify important info.</span>
        </div>
        <div class={styles.footerActions}>
          <button class={styles.footerAction} disabled={disabled}>Use Search</button>
          <button class={styles.footerAction} disabled={disabled}>Add Image</button>
        </div>
      </div>
    </div>
  );
}
