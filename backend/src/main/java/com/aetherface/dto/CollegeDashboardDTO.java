package com.aetherface.dto;

import java.util.List;
import java.util.Map;

public class CollegeDashboardDTO {
    private Long collegeId;
    private String collegeName;
    private String collegeCode;
    private String email;
    private String adminName;
    private String subscriptionPlan;
    private Integer maxStudents;
    private Double matchingThreshold;
    private String livenessPolicy;
    private String timezone;

    private long totalStudents;
    private long totalFaculty;
    private long totalDepartments;
    private long attendanceToday;
    private double attendanceRateToday;
    private double weeklyGrowthRate;
    private long lowAttendanceAlertCount;

    private List<Map<String, Object>> trendDays;
    private List<Map<String, Object>> departmentBreakdown;
    private List<AttendanceResponse> recentLogs;

    public CollegeDashboardDTO() {}

    public Long getCollegeId() { return collegeId; }
    public void setCollegeId(Long collegeId) { this.collegeId = collegeId; }

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public String getCollegeCode() { return collegeCode; }
    public void setCollegeCode(String collegeCode) { this.collegeCode = collegeCode; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getAdminName() { return adminName; }
    public void setAdminName(String adminName) { this.adminName = adminName; }

    public String getSubscriptionPlan() { return subscriptionPlan; }
    public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }

    public Integer getMaxStudents() { return maxStudents; }
    public void setMaxStudents(Integer maxStudents) { this.maxStudents = maxStudents; }

    public Double getMatchingThreshold() { return matchingThreshold; }
    public void setMatchingThreshold(Double matchingThreshold) { this.matchingThreshold = matchingThreshold; }

    public String getLivenessPolicy() { return livenessPolicy; }
    public void setLivenessPolicy(String livenessPolicy) { this.livenessPolicy = livenessPolicy; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public long getTotalFaculty() { return totalFaculty; }
    public void setTotalFaculty(long totalFaculty) { this.totalFaculty = totalFaculty; }

    public long getTotalDepartments() { return totalDepartments; }
    public void setTotalDepartments(long totalDepartments) { this.totalDepartments = totalDepartments; }

    public long getAttendanceToday() { return attendanceToday; }
    public void setAttendanceToday(long attendanceToday) { this.attendanceToday = attendanceToday; }

    public double getAttendanceRateToday() { return attendanceRateToday; }
    public void setAttendanceRateToday(double attendanceRateToday) { this.attendanceRateToday = attendanceRateToday; }

    public double getWeeklyGrowthRate() { return weeklyGrowthRate; }
    public void setWeeklyGrowthRate(double weeklyGrowthRate) { this.weeklyGrowthRate = weeklyGrowthRate; }

    public long getLowAttendanceAlertCount() { return lowAttendanceAlertCount; }
    public void setLowAttendanceAlertCount(long lowAttendanceAlertCount) { this.lowAttendanceAlertCount = lowAttendanceAlertCount; }

    public List<Map<String, Object>> getTrendDays() { return trendDays; }
    public void setTrendDays(List<Map<String, Object>> trendDays) { this.trendDays = trendDays; }

    public List<Map<String, Object>> getDepartmentBreakdown() { return departmentBreakdown; }
    public void setDepartmentBreakdown(List<Map<String, Object>> departmentBreakdown) { this.departmentBreakdown = departmentBreakdown; }

    public List<AttendanceResponse> getRecentLogs() { return recentLogs; }
    public void setRecentLogs(List<AttendanceResponse> recentLogs) { this.recentLogs = recentLogs; }
}
