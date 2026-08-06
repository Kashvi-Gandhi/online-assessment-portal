import React, { useState, useEffect } from 'react';

const Timer = ({ durationMinutes, onTimeUp }) => {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);

  useEffect(() => {
    // Timer countdown logic
    if (secondsLeft <= 0) {
      onTimeUp();
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft, onTimeUp]);

  // Format time as MM:SS
  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  // Determine if warning color should be applied (under 5 minutes)
  const isWarning = secondsLeft < 300;

  return (
    <div style={isWarning ? { ...styles.timer, ...styles.timerWarning } : styles.timer}>
      <span style={styles.timerIcon}>⏱️</span>
      <span style={styles.timerText}>{formatTime(secondsLeft)}</span>
    </div>
  );
};

const styles = {
  timer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#F1F5F9',
    padding: '0.75rem 1.25rem',
    borderRadius: '8px',
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#0F172A',
    border: '2px solid #E2E8F0',
    transition: 'all 0.3s',
  },
  timerWarning: {
    backgroundColor: '#FEE2E2',
    borderColor: '#E11D48',
    color: '#E11D48',
  },
  timerIcon: {
    fontSize: '1.5rem',
  },
  timerText: {
    fontVariantNumeric: 'tabular-nums',
  },
};

export default Timer;
