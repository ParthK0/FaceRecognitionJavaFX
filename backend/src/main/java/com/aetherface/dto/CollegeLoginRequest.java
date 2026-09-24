package com.aetherface.dto;

import jakarta.validation.constraints.NotBlank;

public class CollegeLoginRequest {

    @NotBlank(message = "Institution code or email is required")
    private String identifier;

    @NotBlank(message = "Password is required")
    private String password;

    public CollegeLoginRequest() {}

    public CollegeLoginRequest(String identifier, String password) {
        this.identifier = identifier;
        this.password = password;
    }

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
