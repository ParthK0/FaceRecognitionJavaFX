package com.aetherface.dto;

import com.aetherface.entity.LeaveRequest;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public class LeaveRequestDTO {

    private Integer id;
    private Integer studentId;
    private String studentName;
    private String rollNumber;
    private LocalDate startDate;
    private LocalDate endDate;
    private String reason;
    private String documentUrl;
    private String status;
    private String reviewerName;
    private OffsetDateTime createdAt;

    public LeaveRequestDTO() {}

    public static LeaveRequestDTO fromEntity(LeaveRequest lr) {
        LeaveRequestDTO dto = new LeaveRequestDTO();
        dto.setId(lr.getId());
        if (lr.getStudent() != null) {
            dto.setStudentId(lr.getStudent().getStudentId());
            dto.setStudentName(lr.getStudent().getFullName());
            dto.setRollNumber(lr.getStudent().getRollNumber());
        }
        dto.setStartDate(lr.getStartDate());
        dto.setEndDate(lr.getEndDate());
        dto.setReason(lr.getReason());
        dto.setDocumentUrl(lr.getDocumentUrl());
        dto.setStatus(lr.getStatus());
        if (lr.getReviewedBy() != null) {
            dto.setReviewerName(lr.getReviewedBy().getFullName());
        }
        dto.setCreatedAt(lr.getCreatedAt());
        return dto;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getDocumentUrl() { return documentUrl; }
    public void setDocumentUrl(String documentUrl) { this.documentUrl = documentUrl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getReviewerName() { return reviewerName; }
    public void setReviewerName(String reviewerName) { this.reviewerName = reviewerName; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
