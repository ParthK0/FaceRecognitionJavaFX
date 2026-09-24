package com.aetherface.dto;

import com.aetherface.entity.Attendance;

public class AttendanceResponse {

    private Integer id;
    private Integer studentId;
    private String studentName;
    private String rollNo;
    private String course;
    private String date;
    private String time;
    private Float confidence;
    private String status;

    public AttendanceResponse() {}

    public AttendanceResponse(Integer id, Integer studentId, String studentName, String rollNo, String course, String date, String time, Float confidence, String status) {
        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.rollNo = rollNo;
        this.course = course;
        this.date = date;
        this.time = time;
        this.confidence = confidence;
        this.status = status;
    }

    public static AttendanceResponse fromEntity(Attendance a) {
        return new AttendanceResponse(
                a.getAttendanceId(),
                a.getStudent() != null ? a.getStudent().getStudentId() : null,
                a.getStudent() != null ? a.getStudent().getFullName() : "Unknown",
                a.getStudent() != null ? a.getStudent().getRollNumber() : "N/A",
                a.getCourse() != null ? a.getCourse().getCourseName() : "General",
                a.getAttendanceDate() != null ? a.getAttendanceDate().toString() : "",
                a.getAttendanceTime() != null ? a.getAttendanceTime().toString() : "",
                a.getConfidenceScore(),
                a.getStatus()
        );
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }

    public Float getConfidence() { return confidence; }
    public void setConfidence(Float confidence) { this.confidence = confidence; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
