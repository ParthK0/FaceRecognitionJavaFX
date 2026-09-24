package com.aetherface.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "colleges")
public class College {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "college_id")
    private Long collegeId;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "code", nullable = false, unique = true, length = 30)
    private String code;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "address", length = 500)
    private String address;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "subscription_plan", length = 50)
    private String subscriptionPlan = "pro";

    @Column(name = "max_students")
    private Integer maxStudents = 1000;

    @Column(name = "is_verified")
    private Boolean verified = true;

    @JsonIgnore
    @Column(name = "admin_password", nullable = false)
    private String adminPassword;

    @Column(name = "admin_name", length = 100)
    private String adminName = "Institution Admin";

    @Column(name = "matching_threshold")
    private Double matchingThreshold = 0.85;

    @Column(name = "liveness_policy", length = 50)
    private String livenessPolicy = "strict";

    @Column(name = "timezone", length = 100)
    private String timezone = "Asia/Kolkata (UTC+05:30)";

    @Column(name = "created_at")
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    public College() {}

    public College(String name, String code, String email, String adminPassword, String adminName) {
        this.name = name;
        this.code = code;
        this.email = email;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
    }

    public Long getCollegeId() { return collegeId; }
    public void setCollegeId(Long collegeId) { this.collegeId = collegeId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }

    public String getSubscriptionPlan() { return subscriptionPlan; }
    public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }

    public Integer getMaxStudents() { return maxStudents; }
    public void setMaxStudents(Integer maxStudents) { this.maxStudents = maxStudents; }

    public Boolean getVerified() { return verified; }
    public void setVerified(Boolean verified) { this.verified = verified; }

    public String getAdminPassword() { return adminPassword; }
    public void setAdminPassword(String adminPassword) { this.adminPassword = adminPassword; }

    public String getAdminName() { return adminName; }
    public void setAdminName(String adminName) { this.adminName = adminName; }

    public Double getMatchingThreshold() { return matchingThreshold; }
    public void setMatchingThreshold(Double matchingThreshold) { this.matchingThreshold = matchingThreshold; }

    public String getLivenessPolicy() { return livenessPolicy; }
    public void setLivenessPolicy(String livenessPolicy) { this.livenessPolicy = livenessPolicy; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
