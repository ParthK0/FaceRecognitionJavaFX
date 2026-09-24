package com.aetherface.dto;

import java.time.LocalDate;

public class HeatmapDayDTO {

    private LocalDate date;
    private long checkInCount;
    private String primaryStatus;

    public HeatmapDayDTO() {}

    public HeatmapDayDTO(LocalDate date, long checkInCount, String primaryStatus) {
        this.date = date;
        this.checkInCount = checkInCount;
        this.primaryStatus = primaryStatus;
    }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public long getCheckInCount() { return checkInCount; }
    public void setCheckInCount(long checkInCount) { this.checkInCount = checkInCount; }

    public String getPrimaryStatus() { return primaryStatus; }
    public void setPrimaryStatus(String primaryStatus) { this.primaryStatus = primaryStatus; }
}
