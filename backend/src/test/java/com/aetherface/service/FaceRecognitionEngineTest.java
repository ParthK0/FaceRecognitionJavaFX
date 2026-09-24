package com.aetherface.service;

import com.aetherface.entity.Attendance;
import com.aetherface.entity.Student;
import com.aetherface.repository.FaceEmbeddingRepository;
import com.aetherface.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FaceRecognitionEngineTest {

    @Mock
    private FaceEmbeddingRepository embeddingRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private AttendanceService attendanceService;

    private BiometricSecurityService biometricSecurityService;
    private FaceRecognitionEngine engine;

    private String valid512Vector;

    @BeforeEach
    void setUp() {
        biometricSecurityService = new BiometricSecurityService("TestMasterKey1234567890TestKey2026");
        engine = new FaceRecognitionEngine(
                embeddingRepository,
                studentRepository,
                attendanceService,
                biometricSecurityService,
                0.65f
        );

        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < 512; i++) {
            sb.append("0.05");
            if (i < 511) sb.append(",");
        }
        sb.append("]");
        valid512Vector = sb.toString();
    }

    @Test
    @DisplayName("Should successfully recognize student and mark attendance when similarity >= 0.65")
    void testRecognizeAboveThresholdMarksAttendance() {
        FaceEmbeddingRepository.VectorSearchResult match = mock(FaceEmbeddingRepository.VectorSearchResult.class);
        when(match.getStudentId()).thenReturn(42);
        when(match.getSimilarity()).thenReturn(0.88f);
        when(embeddingRepository.findNearestNeighbor(valid512Vector)).thenReturn(match);

        Student student = new Student();
        student.setStudentId(42);
        student.setFullName("Ada Lovelace");
        student.setRollNumber("CS-2026-001");
        when(studentRepository.findById(42)).thenReturn(Optional.of(student));

        Attendance attendance = new Attendance();
        attendance.setAttendanceId(101);
        when(attendanceService.markAttendance(eq(42), any(), eq(0.88f), eq("DEVICE_TEST"))).thenReturn(attendance);

        FaceRecognitionEngine.RecognitionResult result = engine.recognizeAndMark(valid512Vector, "DEVICE_TEST");

        assertTrue(result.isRecognized());
        assertEquals(0.88f, result.getConfidence(), 0.001f);
        assertEquals("Ada Lovelace", result.getStudent().getFullName());
        verify(attendanceService, times(1)).markAttendance(eq(42), any(), eq(0.88f), eq("DEVICE_TEST"));
    }

    @Test
    @DisplayName("Should reject and not mark attendance when similarity < 0.65 cutoff threshold")
    void testRecognizeBelowThresholdRejects() {
        FaceEmbeddingRepository.VectorSearchResult match = mock(FaceEmbeddingRepository.VectorSearchResult.class);
        when(match.getStudentId()).thenReturn(42);
        when(match.getSimilarity()).thenReturn(0.52f);
        when(embeddingRepository.findNearestNeighbor(valid512Vector)).thenReturn(match);

        FaceRecognitionEngine.RecognitionResult result = engine.recognizeAndMark(valid512Vector, "DEVICE_TEST");

        assertFalse(result.isRecognized());
        assertEquals(0.52f, result.getConfidence(), 0.001f);
        assertNull(result.getStudent());
        verify(attendanceService, never()).markAttendance(anyInt(), any(), anyFloat(), anyString());
    }

    @Test
    @DisplayName("Should reject invalid or malformed vector payloads fail-closed")
    void testRecognizeInvalidVectorRejects() {
        FaceRecognitionEngine.RecognitionResult emptyRes = engine.recognizeAndMark("", "DEVICE_TEST");
        assertFalse(emptyRes.isRecognized());
        assertEquals(0.0f, emptyRes.getConfidence());

        FaceRecognitionEngine.RecognitionResult nullRes = engine.recognizeAndMark(null, "DEVICE_TEST");
        assertFalse(nullRes.isRecognized());

        FaceRecognitionEngine.RecognitionResult malformedRes = engine.recognizeAndMark("[1.0, 2.0]", "DEVICE_TEST");
        assertFalse(malformedRes.isRecognized());
        assertTrue(malformedRes.getMessage().contains("Inference error"));
    }
}
