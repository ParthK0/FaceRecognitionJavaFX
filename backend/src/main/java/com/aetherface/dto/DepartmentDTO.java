package com.aetherface.dto;

public class DepartmentDTO {
    private Long departmentId;
    private String name;
    private String code;
    private String headName;
    private long studentCount;
    private long facultyCount;

    public DepartmentDTO() {}

    public DepartmentDTO(Long departmentId, String name, String code, String headName) {
        this.departmentId = departmentId;
        this.name = name;
        this.code = code;
        this.headName = headName;
    }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getHeadName() { return headName; }
    public void setHeadName(String headName) { this.headName = headName; }

    public long getStudentCount() { return studentCount; }
    public void setStudentCount(long studentCount) { this.studentCount = studentCount; }

    public long getFacultyCount() { return facultyCount; }
    public void setFacultyCount(long facultyCount) { this.facultyCount = facultyCount; }
}
