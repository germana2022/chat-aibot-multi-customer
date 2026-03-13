import type { JSX } from 'preact';
import styles from './Avatar.module.css';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  imageUrl?: string;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
}

/**
 * Avatar Component
 * 
 * Displays user avatar with initials or image.
 * Automatically generates color based on name if not specified.
 */
export function Avatar({ 
  name, 
  size = 'md', 
  imageUrl,
  color 
}: AvatarProps): JSX.Element {
  // Get initials from name (first letter of first two words)
  const getInitials = (fullName: string): string => {
    const words = fullName.trim().split(/\s+/);
    if (words.length === 1) {
      return words[0].charAt(0).toUpperCase();
    }
    return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
  };

  // Generate color based on name hash if not specified
  const getColorClass = (): string => {
    if (color) {
      return styles[`color${color.charAt(0).toUpperCase() + color.slice(1)}`];
    }

    // Simple hash function to generate consistent colors
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const colors = ['primary', 'secondary', 'success', 'warning', 'error'];
    const colorIndex = Math.abs(hash) % colors.length;
    const selectedColor = colors[colorIndex];
    
    return styles[`color${selectedColor.charAt(0).toUpperCase() + selectedColor.slice(1)}`];
  };

  const initials = getInitials(name);
  const sizeClass = styles[size];
  const colorClass = getColorClass();

  return (
    <div 
      className={`${styles.avatar} ${sizeClass} ${colorClass}`}
      title={name}
      role="img"
      aria-label={`Avatar for ${name}`}
    >
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={name}
          className={styles.image}
        />
      ) : (
        <span className={styles.initials}>{initials}</span>
      )}
    </div>
  );
}
