package com.aetherface.dto;

import java.util.List;

public class AttendanceSummaryDTO {

    private long totalDays;
    private long presentDays;
    private long lateDays;
    private long absentDays;
    private long excusedDays;
    private double attendancePercentage;
    private int currentStreak;
    private int longestStreak;
    private List<MonthlyBreakdownDTO> monthlyBreakdown;

    public AttendanceSummaryDTO() {}

    public long getTotalDays() { return totalDays; }
    public void setTotalDays(long totalDays) { this.totalDays = totalDays; }

    public long getPresentDays() { return presentDays; }
    public void setPresentDays(long presentDays) { this.presentDays = presentDays; }

    public long getLateDays() { return lateDays; }
    public void setLateDays(long lateDays) { this.lateDays = lateDays; }

    public long getAbsentDays() { return absentDays; }
    public void setAbsentDays(long absentDays) { this.absentDays = absentDays; }

    public long getExcusedDays() { return excusedDays; }
    public void setExcusedDays(long excusedDays) { this.excusedDays = excusedDays; }

    public double getAttendancePercentage() { return attendancePercentage; }
    public void setAttendancePercentage(double attendancePercentage) { this.attendancePercentage = attendancePercentage; }

    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }

    public int getLongestStreak() { return longestStreak; }
    public void setLongestStreak(int longestStreak) { this.longestStreak = longestStreak; }

    public List<MonthlyBreakdownDTO> getMonthlyBreakdown() { return monthlyBreakdown; }
    public void setMonthlyBreakdown(List<MonthlyBreakdownDTO> monthlyBreakdown) { this.monthlyBreakdown = monthlyBreakdown; }
}
