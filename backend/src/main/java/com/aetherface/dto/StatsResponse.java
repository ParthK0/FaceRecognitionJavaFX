package com.aetherface.dto;

public class StatsResponse {

    private long totalStudents;
    private long totalEmbeddings;
    private long attendanceToday;
    private String vectorIndexEngine;
    private String status;

    public StatsResponse() {}

    public StatsResponse(long totalStudents, long totalEmbeddings, long attendanceToday, String vectorIndexEngine, String status) {
        this.totalStudents = totalStudents;
        this.totalEmbeddings = totalEmbeddings;
        this.attendanceToday = attendanceToday;
        this.vectorIndexEngine = vectorIndexEngine;
        this.status = status;
    }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public long getTotalEmbeddings() { return totalEmbeddings; }
    public void setTotalEmbeddings(long totalEmbeddings) { this.totalEmbeddings = totalEmbeddings; }

    public long getAttendanceToday() { return attendanceToday; }
    public void setAttendanceToday(long attendanceToday) { this.attendanceToday = attendanceToday; }

    public String getVectorIndexEngine() { return vectorIndexEngine; }
    public void setVectorIndexEngine(String vectorIndexEngine) { this.vectorIndexEngine = vectorIndexEngine; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
