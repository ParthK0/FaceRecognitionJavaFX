package com.aetherface.controller;

import com.aetherface.dto.RecognizeRequest;
import com.aetherface.dto.RecognizeResponse;
import com.aetherface.service.FaceRecognitionEngine;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class RecognitionController {

    private final FaceRecognitionEngine recognitionEngine;

    public RecognitionController(FaceRecognitionEngine recognitionEngine) {
        this.recognitionEngine = recognitionEngine;
    }

    @PostMapping("/recognize")
    public ResponseEntity<RecognizeResponse> recognizeFace(@Valid @RequestBody RecognizeRequest request) {
        FaceRecognitionEngine.RecognitionResult result = recognitionEngine.recognizeAndMark(
                request.getVector(),
                request.getDeviceId()
        );

        if (result.isRecognized()) {
            return ResponseEntity.ok(RecognizeResponse.success(
                    result.getStudent().getStudentId(),
                    result.getStudent().getFullName(),
                    result.getStudent().getRollNumber(),
                    result.getStudent().getCourse() != null ? result.getStudent().getCourse().getCourseName() : "General",
                    result.getConfidence(),
                    result.getMessage()
            ));
        } else {
            return ResponseEntity.ok(RecognizeResponse.notFound(
                    result.getConfidence(),
                    result.getMessage()
            ));
        }
    }
}
