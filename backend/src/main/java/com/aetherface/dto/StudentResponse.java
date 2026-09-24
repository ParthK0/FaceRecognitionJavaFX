package com.aetherface.dto;

import com.aetherface.entity.Student;

public class StudentResponse {

    private Integer id;
    private String name;
    private String rollNo;
    private String admissionNo;
    private String course;
    private Integer semester;
    private String academicYear;
    private String status;

    public StudentResponse() {}

    public StudentResponse(Integer id, String name, String rollNo, String admissionNo, String course, Integer semester, String academicYear, String status) {
        this.id = id;
        this.name = name;
        this.rollNo = rollNo;
        this.admissionNo = admissionNo;
        this.course = course;
        this.semester = semester;
        this.academicYear = academicYear;
        this.status = status;
    }

    public static StudentResponse fromEntity(Student s) {
        return new StudentResponse(
                s.getStudentId(),
                s.getFullName(),
                s.getRollNumber(),
                s.getAdmissionNumber(),
                s.getCourse() != null ? s.getCourse().getCourseName() : "General",
                s.getSemester(),
                s.getAcademicYear(),
                Boolean.TRUE.equals(s.getActive()) ? "Active" : "Inactive"
        );
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getAdmissionNo() { return admissionNo; }
    public void setAdmissionNo(String admissionNo) { this.admissionNo = admissionNo; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public Integer getSemester() { return semester; }
    public void setSemester(Integer semester) { this.semester = semester; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
