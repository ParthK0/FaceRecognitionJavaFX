package com.aetherface.dto;

import jakarta.validation.constraints.NotBlank;

public class RecognizeRequest {

    @NotBlank(message = "Vector payload is required for pgvector matching")
    private String vector;

    private String deviceId = "DEVICE_WEB_CLIENT";

    public RecognizeRequest() {}

    public RecognizeRequest(String vector, String deviceId) {
        this.vector = vector;
        this.deviceId = deviceId;
    }

    public String getVector() { return vector; }
    public void setVector(String vector) { this.vector = vector; }

    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }
}
