import React from 'react';

/**
 * AttendanceGauge: Animated circular SVG gauge (0–100%)
 * Dynamically changes colors based on standard academic attendance benchmarks:
 * - >= 85%: Emerald (Optimal / Safe)
 * - 75% - 84.9%: Cyan/Blue (Compliant)
 * - 65% - 74.9%: Amber (Warning / Shortage Risk)
 * - < 65%: Rose (Critical / Debarment Risk)
 */
export default function AttendanceGauge({ percentage = 0, size = 160, strokeWidth = 12 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const validPercent = Math.min(100, Math.max(0, Number(percentage) || 0));
  const strokeDashoffset = circumference - (validPercent / 100) * circumference;

  let color = 'var(--accent-emerald)';
  let glowColor = 'rgba(16, 185, 129, 0.35)';
  let statusText = 'Optimal Attendance';
  let badgeClass = 'gauge-badge-optimal';

  if (validPercent < 65) {
    color = 'var(--accent-rose)';
    glowColor = 'rgba(244, 63, 94, 0.4)';
    statusText = 'Critical Shortage';
    badgeClass = 'gauge-badge-critical';
  } else if (validPercent < 75) {
    color = 'var(--accent-amber)';
    glowColor = 'rgba(245, 158, 11, 0.4)';
    statusText = 'Attendance Warning';
    badgeClass = 'gauge-badge-warning';
  } else if (validPercent < 85) {
    color = 'var(--accent-cyan)';
    glowColor = 'rgba(56, 189, 248, 0.35)';
    statusText = 'Good Standing';
    badgeClass = 'gauge-badge-good';
  }

  return (
    <div className="attendance-gauge-container">
      <div className="gauge-svg-wrapper" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="gauge-svg">
          <circle
            className="gauge-bg-circle"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeWidth}
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <circle
            className="gauge-progress-circle"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: strokeDashoffset,
              filter: `drop-shadow(0 0 10px ${glowColor})`,
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.4s ease'
            }}
          />
        </svg>

        <div className="gauge-inner-content">
          <span className="gauge-value">{validPercent.toFixed(1)}<span className="gauge-percent-sign">%</span></span>
          <span className="gauge-sublabel">Presence Rate</span>
        </div>
      </div>

      <div className={`gauge-status-badge ${badgeClass}`}>
        <span className="gauge-status-dot" style={{ backgroundColor: color }}></span>
        <span>{statusText}</span>
      </div>
    </div>
  );
}
