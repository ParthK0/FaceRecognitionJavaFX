package com.aetherface.dto;

public record StudentRegistrationResponse(
        String status,
        Integer studentId,
        String name
) {}
