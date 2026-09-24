package com.aetherface.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CollegeRegisterRequest {

    @NotBlank(message = "Institution name is required")
    @Size(max = 255)
    private String name;

    @NotBlank(message = "Institution code is required")
    @Size(max = 30)
    private String code;

    @NotBlank(message = "Email is required")
    @Size(max = 255)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private String adminName = "Institution Admin";
    private String phone;
    private String address;
    private String city;
    private String state;
    private String subscriptionPlan = "pro";
    private Double matchingThreshold = 0.85;
    private String livenessPolicy = "strict";
    private String timezone = "Asia/Kolkata (UTC+05:30)";

    public CollegeRegisterRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getAdminName() { return adminName; }
    public void setAdminName(String adminName) { this.adminName = adminName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getSubscriptionPlan() { return subscriptionPlan; }
    public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }

    public Double getMatchingThreshold() { return matchingThreshold; }
    public void setMatchingThreshold(Double matchingThreshold) { this.matchingThreshold = matchingThreshold; }

    public String getLivenessPolicy() { return livenessPolicy; }
    public void setLivenessPolicy(String livenessPolicy) { this.livenessPolicy = livenessPolicy; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }
}
