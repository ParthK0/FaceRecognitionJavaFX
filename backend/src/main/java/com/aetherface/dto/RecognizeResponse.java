package com.aetherface.dto;

public class RecognizeResponse {

    private boolean recognized;
    private Integer studentId;
    private String name;
    private String rollNo;
    private String course;
    private Float confidence;
    private String message;

    public RecognizeResponse() {}

    public RecognizeResponse(boolean recognized, Integer studentId, String name, String rollNo, String course, Float confidence, String message) {
        this.recognized = recognized;
        this.studentId = studentId;
        this.name = name;
        this.rollNo = rollNo;
        this.course = course;
        this.confidence = confidence;
        this.message = message;
    }

    public static RecognizeResponse success(Integer studentId, String name, String rollNo, String course, Float confidence, String message) {
        return new RecognizeResponse(true, studentId, name, rollNo, course, confidence, message);
    }

    public static RecognizeResponse notFound(Float confidence, String message) {
        return new RecognizeResponse(false, null, null, null, null, confidence, message);
    }

    public boolean isRecognized() { return recognized; }
    public void setRecognized(boolean recognized) { this.recognized = recognized; }

    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer studentId) { this.studentId = studentId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public Float getConfidence() { return confidence; }
    public void setConfidence(Float confidence) { this.confidence = confidence; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
