import React from 'react';

/**
 * StreakCounter: Displays consecutive attendance streak with glowing flame animation,
 * milestone badges, and all-time record comparison.
 */
export default function StreakCounter({ currentStreak = 0, longestStreak = 0 }) {
  const isHot = currentStreak >= 5;
  const isMaster = currentStreak >= 15;

  return (
    <div className={`streak-counter-card ${isHot ? 'streak-hot' : ''}`}>
      <div className="streak-icon-wrap">
        <span className="streak-flame-icon">🔥</span>
        {isHot && <div className="streak-halo-glow"></div>}
      </div>

      <div className="streak-info">
        <div className="streak-value-row">
          <span className="streak-number">{currentStreak}</span>
          <span className="streak-unit">{currentStreak === 1 ? 'Day' : 'Days'}</span>
        </div>
        <span className="streak-title">Consecutive Streak</span>

        <div className="streak-meta-row">
          <span className="streak-record-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            Personal Best: {Math.max(currentStreak, longestStreak)} Days
          </span>
          {isMaster && (
            <span className="streak-tier-badge">Apex Consistency</span>
          )}
        </div>
      </div>
    </div>
  );
}
