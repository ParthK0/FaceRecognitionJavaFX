package com.aetherface.service;

import com.aetherface.entity.Attendance;
import com.aetherface.entity.Course;
import com.aetherface.entity.Student;
import com.aetherface.repository.AttendanceRepository;
import com.aetherface.repository.CourseRepository;
import com.aetherface.repository.FaceEmbeddingRepository;
import com.aetherface.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final FaceEmbeddingRepository embeddingRepository;
    private final WebSocketNotificationService notificationService;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            FaceEmbeddingRepository embeddingRepository,
            WebSocketNotificationService notificationService) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.embeddingRepository = embeddingRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public Attendance markAttendance(Integer studentId, Integer courseId, Float confidence, String deviceId) {
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        Optional<Attendance> existing = attendanceRepository.findByStudent_StudentIdAndAttendanceDate(studentId, today);
        if (existing.isPresent()) {
            return existing.get();
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));

        Course course = null;
        if (courseId != null) {
            course = courseRepository.findById(courseId).orElse(null);
        }
        if (course == null && student.getCourse() != null) {
            course = student.getCourse();
        }

        Attendance attendance = new Attendance(
                student,
                course,
                today,
                now,
                "PRESENT",
                confidence != null ? confidence : 0.95f
        );
        attendance.setVerificationMethod("HNSW_PGVECTOR_ARCFACE");
        attendance.setDeviceId(deviceId != null ? deviceId : "DEVICE_WEB_CLIENT");

        Attendance saved = attendanceRepository.save(attendance);

        // Broadcast Real-time Event via WebSocket
        Map<String, Object> event = new HashMap<>();
        event.put("attendanceId", saved.getAttendanceId());
        event.put("studentName", student.getFullName());
        event.put("rollNo", student.getRollNumber());
        event.put("course", course != null ? course.getCourseName() : "General");
        event.put("time", now.format(DateTimeFormatter.ofPattern("HH:mm:ss")));
        event.put("confidence", confidence);
        event.put("status", "PRESENT");
        notificationService.broadcastAttendanceEvent(event);

        return saved;
    }

    public List<Attendance> getTodayAttendance() {
        return attendanceRepository.findByAttendanceDateWithDetails(LocalDate.now());
    }

    public List<Attendance> getRecentAttendance() {
        return attendanceRepository.findRecentAttendancePaginated(
                org.springframework.data.domain.PageRequest.of(0, 50)
        ).getContent();
    }

    private volatile CachedStats cachedStats;
    private static final long STATS_CACHE_TTL_MS = 20_000; // 20-second TTL cache

    private record CachedStats(com.aetherface.dto.StatsResponse stats, long timestamp) {}

    public com.aetherface.dto.StatsResponse getSystemStats() {
        long now = System.currentTimeMillis();
        CachedStats current = cachedStats;
        if (current != null && (now - current.timestamp()) < STATS_CACHE_TTL_MS) {
            return current.stats();
        }

        com.aetherface.dto.StatsResponse stats = new com.aetherface.dto.StatsResponse(
                studentRepository.countByActiveTrue(),
                embeddingRepository.count(),
                attendanceRepository.countByAttendanceDate(LocalDate.now()),
                "PostgreSQL pgvector (HNSW)",
                "ACTIVE"
        );

        cachedStats = new CachedStats(stats, now);
        return stats;
    }

    public String generateAttendanceCsv(LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findForExport(startDate, endDate);
        StringBuilder csv = new StringBuilder();
        csv.append("Attendance_ID,Student_ID,Student_Name,Roll_Number,Course,Date,Time,Status,Confidence\n");
        for (Attendance a : records) {
            csv.append(String.format("%d,%d,\"%s\",\"%s\",\"%s\",%s,%s,%s,%.2f\n",
                    a.getAttendanceId(),
                    a.getStudent() != null ? a.getStudent().getStudentId() : 0,
                    a.getStudent() != null ? a.getStudent().getFullName().replace("\"", "\"\"") : "Unknown",
                    a.getStudent() != null ? a.getStudent().getRollNumber() : "N/A",
                    a.getCourse() != null ? a.getCourse().getCourseName().replace("\"", "\"\"") : "General",
                    a.getAttendanceDate(),
                    a.getAttendanceTime(),
                    a.getStatus(),
                    a.getConfidenceScore()
            ));
        }
        return csv.toString();
    }
}
