package com.aetherface.controller;

import com.aetherface.entity.Attendance;
import com.aetherface.service.AttendanceService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping("/attendance")
    public ResponseEntity<List<Map<String, Object>>> getAttendance() {
        List<Attendance> records = attendanceService.getRecentAttendance();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Attendance a : records) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", a.getAttendanceId());
            map.put("studentName", a.getStudent().getFullName());
            map.put("rollNo", a.getStudent().getRollNumber());
            map.put("course", a.getCourse() != null ? a.getCourse().getCourseName() : "General");
            map.put("time", a.getAttendanceTime() != null ? a.getAttendanceTime().toString() : "");
            map.put("date", a.getAttendanceDate() != null ? a.getAttendanceDate().toString() : "");
            map.put("confidence", a.getConfidenceScore());
            map.put("status", a.getStatus());
            result.add(map);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv() {
        String csv = attendanceService.generateAttendanceCsv();
        byte[] bytes = csv.getBytes(StandardCharsets.UTF_8);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"attendance_report_" + System.currentTimeMillis() + ".csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(bytes);
    }
}
