package com.aetherface.service;

import com.aetherface.entity.Attendance;
import com.aetherface.entity.Student;
import com.aetherface.repository.FaceEmbeddingRepository;
import com.aetherface.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class FaceRecognitionEngine {

    private final FaceEmbeddingRepository embeddingRepository;
    private final StudentRepository studentRepository;
    private final AttendanceService attendanceService;
    private final BiometricSecurityService biometricSecurityService;
    private final float similarityThreshold;

    public FaceRecognitionEngine(
            FaceEmbeddingRepository embeddingRepository,
            StudentRepository studentRepository,
            AttendanceService attendanceService,
            BiometricSecurityService biometricSecurityService,
            @Value("${app.biometric.similarity-threshold:0.65}") float similarityThreshold) {
        this.embeddingRepository = embeddingRepository;
        this.studentRepository = studentRepository;
        this.attendanceService = attendanceService;
        this.biometricSecurityService = biometricSecurityService;
        this.similarityThreshold = similarityThreshold;
    }

    /**
     * Executes Sub-Millisecond HNSW Vector Cosine Matching via pgvector.
     */
    public RecognitionResult recognizeAndMark(String targetVector, String deviceId) {
        if (targetVector == null || targetVector.trim().isEmpty()) {
            return new RecognitionResult(false, null, 0.0f, "Empty vector payload");
        }

        try {
            biometricSecurityService.validateVectorIntegrity(targetVector, 512);
            FaceEmbeddingRepository.VectorSearchResult match = embeddingRepository.findNearestNeighbor(targetVector);

            if (match == null || match.getStudentId() == null) {
                return new RecognitionResult(false, null, 0.0f, "No registered face vectors in database");
            }

            float similarity = match.getSimilarity() != null ? match.getSimilarity() : 0.0f;

            if (similarity >= similarityThreshold) {
                Student student = studentRepository.findById(match.getStudentId()).orElse(null);
                if (student != null) {
                    Attendance att = attendanceService.markAttendance(
                            student.getStudentId(),
                            student.getCourse() != null ? student.getCourse().getCourseId() : null,
                            similarity,
                            deviceId
                    );
                    return new RecognitionResult(true, student, similarity, "Match verified: " + student.getFullName());
                }
            }

            return new RecognitionResult(false, null, similarity, "Face not recognized (Similarity: " + String.format("%.2f", similarity) + ")");
        } catch (Exception e) {
            return new RecognitionResult(false, null, 0.0f, "Inference error: " + e.getMessage());
        }
    }

    public static class RecognitionResult {
        private final boolean recognized;
        private final Student student;
        private final float confidence;
        private final String message;

        public RecognitionResult(boolean recognized, Student student, float confidence, String message) {
            this.recognized = recognized;
            this.student = student;
            this.confidence = confidence;
            this.message = message;
        }

        public boolean isRecognized() { return recognized; }
        public Student getStudent() { return student; }
        public float getConfidence() { return confidence; }
        public String getMessage() { return message; }
    }
}
