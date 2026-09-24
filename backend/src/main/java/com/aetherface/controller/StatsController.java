package com.aetherface.controller;

import com.aetherface.service.AttendanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class StatsController {

    private final AttendanceService attendanceService;

    public StatsController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping("/stats")
    public ResponseEntity<com.aetherface.dto.StatsResponse> getStats() {
        return ResponseEntity.ok(attendanceService.getSystemStats());
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "AetherFace AI Enterprise"));
    }
}
