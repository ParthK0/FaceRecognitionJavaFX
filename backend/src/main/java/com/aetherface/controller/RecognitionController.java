package com.aetherface.controller;

import com.aetherface.service.FaceRecognitionEngine;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class RecognitionController {

    private final FaceRecognitionEngine recognitionEngine;

    public RecognitionController(FaceRecognitionEngine recognitionEngine) {
        this.recognitionEngine = recognitionEngine;
    }

    @PostMapping("/recognize")
    public ResponseEntity<?> recognizeFace(@RequestBody Map<String, String> payload) {
        String vectorStr = payload.get("vector");
        String deviceId = payload.getOrDefault("deviceId", "DEVICE_WEB_CLIENT");

        if (vectorStr == null || vectorStr.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Vector string payload required for pgvector matching"));
        }

        FaceRecognitionEngine.RecognitionResult result = recognitionEngine.recognizeAndMark(vectorStr, deviceId);

        if (result.isRecognized()) {
            return ResponseEntity.ok(Map.of(
                    "recognized", true,
                    "studentId", result.getStudent().getStudentId(),
                    "name", result.getStudent().getFullName(),
                    "rollNo", result.getStudent().getRollNumber(),
                    "course", result.getStudent().getCourse() != null ? result.getStudent().getCourse().getCourseName() : "General",
                    "confidence", result.getConfidence(),
                    "message", result.getMessage()
            ));
        } else {
            return ResponseEntity.ok(Map.of(
                    "recognized", false,
                    "confidence", result.getConfidence(),
                    "message", result.getMessage()
            ));
        }
    }
}
