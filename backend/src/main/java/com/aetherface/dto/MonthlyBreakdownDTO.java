package com.aetherface.dto;

public class MonthlyBreakdownDTO {

    private int month;
    private String monthName;
    private int year;
    private long presentCount;
    private long lateCount;
    private long absentCount;
    private long excusedCount;

    public MonthlyBreakdownDTO() {}

    public MonthlyBreakdownDTO(int month, String monthName, int year, long presentCount, long lateCount, long absentCount, long excusedCount) {
        this.month = month;
        this.monthName = monthName;
        this.year = year;
        this.presentCount = presentCount;
        this.lateCount = lateCount;
        this.absentCount = absentCount;
        this.excusedCount = excusedCount;
    }

    public int getMonth() { return month; }
    public void setMonth(int month) { this.month = month; }

    public String getMonthName() { return monthName; }
    public void setMonthName(String monthName) { this.monthName = monthName; }

    public int getYear() { return year; }
    public void setYear(int year) { this.year = year; }

    public long getPresentCount() { return presentCount; }
    public void setPresentCount(long presentCount) { this.presentCount = presentCount; }

    public long getLateCount() { return lateCount; }
    public void setLateCount(long lateCount) { this.lateCount = lateCount; }

    public long getAbsentCount() { return absentCount; }
    public void setAbsentCount(long absentCount) { this.absentCount = absentCount; }

    public long getExcusedCount() { return excusedCount; }
    public void setExcusedCount(long excusedCount) { this.excusedCount = excusedCount; }
}
