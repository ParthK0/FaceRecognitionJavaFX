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
        return attendanceRepository.findByAttendanceDateOrderByAttendanceTimeDesc(LocalDate.now());
    }

    public List<Attendance> getRecentAttendance() {
        return attendanceRepository.findTop50RecentAttendance();
    }

    public Map<String, Object> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", studentRepository.countByActiveTrue());
        stats.put("totalEmbeddings", embeddingRepository.count());
        stats.put("attendanceToday", attendanceRepository.countByAttendanceDate(LocalDate.now()));
        stats.put("vectorIndexEngine", "PostgreSQL pgvector (HNSW)");
        stats.put("status", "ACTIVE");
        return stats;
    }

    public String generateAttendanceCsv() {
        List<Attendance> records = getRecentAttendance();
        StringBuilder csv = new StringBuilder();
        csv.append("Attendance_ID,Student_ID,Student_Name,Roll_Number,Course,Date,Time,Status,Confidence\n");
        for (Attendance a : records) {
            csv.append(String.format("%d,%d,\"%s\",\"%s\",\"%s\",%s,%s,%s,%.2f\n",
                    a.getAttendanceId(),
                    a.getStudent().getStudentId(),
                    a.getStudent().getFullName().replace("\"", "\"\""),
                    a.getStudent().getRollNumber(),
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
