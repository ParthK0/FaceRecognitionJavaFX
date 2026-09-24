import React, { useMemo, useState } from 'react';

/**
 * CalendarHeatmap: 52-week annual activity heatmap showing attendance consistency,
 * interactive cell tooltips, and status-based color coding.
 */
export default function CalendarHeatmap({ data = [], year = new Date().getFullYear() }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  // Map incoming data array to quick lookup by 'YYYY-MM-DD'
  const dataMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (item.date) {
          map.set(item.date, item);
        }
      });
    }
    return map;
  }, [data]);

  // Generate grid of 52 weeks (365/366 days) for the given year
  const { weeks, monthLabels } = useMemo(() => {
    const weeksArr = [];
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    // Adjust start to previous Monday if Jan 1 is not Monday
    const startDay = startDate.getDay();
    const mondayOffset = (startDay === 0 ? -6 : 1 - startDay);
    const iterDate = new Date(startDate);
    iterDate.setDate(startDate.getDate() + mondayOffset);

    const labels = [];
    let currentMonth = -1;

    let currentWeek = [];
    let weekIndex = 0;

    while (iterDate <= endDate || currentWeek.length > 0) {
      const dateStr = iterDate.toISOString().slice(0, 10);
      const isCurrentYear = iterDate.getFullYear() === year;
      const month = iterDate.getMonth();

      if (isCurrentYear && month !== currentMonth && currentWeek.length === 0) {
        currentMonth = month;
        labels.push({
          monthName: iterDate.toLocaleString('default', { month: 'short' }),
          weekIndex: weekIndex
        });
      }

      const record = isCurrentYear ? dataMap.get(dateStr) : null;

      currentWeek.push({
        dateStr,
        date: new Date(iterDate),
        isCurrentYear,
        record
      });

      if (currentWeek.length === 7) {
        weeksArr.push(currentWeek);
        currentWeek = [];
        weekIndex++;
      }

      iterDate.setDate(iterDate.getDate() + 1);

      // Stop once we've crossed into next year and completed the week
      if (iterDate > endDate && currentWeek.length === 0) break;
    }

    return { weeks: weeksArr, monthLabels: labels };
  }, [year, dataMap]);

  const getCellClass = (day) => {
    if (!day.isCurrentYear) return 'heatmap-cell-empty';
    if (!day.record || day.record.checkInCount === 0) return 'heatmap-cell-none';

    const status = (day.record.primaryStatus || '').toUpperCase();
    if (status === 'PRESENT') return 'heatmap-cell-present';
    if (status === 'LATE') return 'heatmap-cell-late';
    if (status === 'ABSENT') return 'heatmap-cell-absent';
    if (status === 'EXCUSED') return 'heatmap-cell-excused';
    return 'heatmap-cell-present';
  };

  return (
    <div className="calendar-heatmap-card">
      <div className="heatmap-header">
        <div className="heatmap-title-wrap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <h4>Annual Attendance Activity Heatmap</h4>
          <span className="heatmap-year-tag">{year}</span>
        </div>

        <div className="heatmap-legend">
          <span className="legend-label">Less</span>
          <span className="legend-box heatmap-cell-none" title="No Class / Off"></span>
          <span className="legend-box heatmap-cell-present" title="Present"></span>
          <span className="legend-box heatmap-cell-late" title="Late"></span>
          <span className="legend-box heatmap-cell-excused" title="Excused Leave"></span>
          <span className="legend-box heatmap-cell-absent" title="Absent"></span>
          <span className="legend-label">More</span>
        </div>
      </div>

      <div className="heatmap-scroll-area">
        <div className="heatmap-grid-wrapper">
          {/* Month labels */}
          <div className="heatmap-month-labels">
            {monthLabels.map((lbl, idx) => (
              <span
                key={idx}
                className="heatmap-month-label"
                style={{ left: `${(lbl.weekIndex * 15.5)}px` }}
              >
                {lbl.monthName}
              </span>
            ))}
          </div>

          <div className="heatmap-body">
            {/* Day of week labels */}
            <div className="heatmap-weekday-labels">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>

            {/* Weeks Columns */}
            <div className="heatmap-columns">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="heatmap-week-col">
                  {week.map((day, dIdx) => (
                    <div
                      key={dIdx}
                      className={`heatmap-cell ${getCellClass(day)}`}
                      onMouseEnter={(e) => {
                        if (day.isCurrentYear) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredDay({
                            ...day,
                            x: rect.left + rect.width / 2,
                            y: rect.top - 8
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredDay(null)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Tooltip */}
      {hoveredDay && (
        <div
          className="heatmap-tooltip"
          style={{
            left: hoveredDay.x,
            top: hoveredDay.y
          }}
        >
          <div className="tooltip-date">
            {hoveredDay.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="tooltip-status">
            {hoveredDay.record ? (
              <>
                <span className={`tooltip-dot status-${hoveredDay.record.primaryStatus?.toLowerCase()}`}></span>
                <strong>{hoveredDay.record.primaryStatus}</strong> ({hoveredDay.record.checkInCount} check-in{hoveredDay.record.checkInCount !== 1 ? 's' : ''})
              </>
            ) : (
              <span className="text-muted">No attendance recorded</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
