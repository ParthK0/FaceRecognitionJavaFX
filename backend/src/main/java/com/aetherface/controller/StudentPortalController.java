package com.aetherface.controller;

import com.aetherface.dto.*;
import com.aetherface.service.StudentPortalService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/portal")
public class StudentPortalController {

    private final StudentPortalService studentPortalService;

    public StudentPortalController(StudentPortalService studentPortalService) {
        this.studentPortalService = studentPortalService;
    }

    /**
     * Public lookup by Roll Number or Admission Number
     */
    @GetMapping("/student/{rollNumber}")
    public ResponseEntity<?> getStudentProfile(@PathVariable String rollNumber) {
        try {
            StudentProfileDTO profile = studentPortalService.getStudentProfile(rollNumber);
            return ResponseEntity.ok(profile);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Unable to retrieve student profile: " + e.getMessage()));
        }
    }

    /**
     * Paginated attendance records for a specific student with date filtering
     */
    @GetMapping("/student/{id}/attendance")
    public ResponseEntity<?> getAttendanceHistory(
            @PathVariable Integer id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        try {
            int safePage = Math.max(0, page);
            int safeSize = Math.min(100, Math.max(1, size));
            Pageable pageable = PageRequest.of(safePage, safeSize);

            Page<AttendanceResponse> records = studentPortalService.getAttendanceHistory(id, startDate, endDate, pageable);
            return ResponseEntity.ok(records);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Unable to fetch attendance history: " + e.getMessage()));
        }
    }

    /**
     * Comprehensive attendance summary (percentages, counts, monthly breakdown, streaks)
     */
    @GetMapping("/student/{id}/attendance/summary")
    public ResponseEntity<?> getAttendanceSummary(@PathVariable Integer id) {
        try {
            AttendanceSummaryDTO summary = studentPortalService.getAttendanceSummary(id);
            return ResponseEntity.ok(summary);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Unable to compute attendance summary: " + e.getMessage()));
        }
    }

    /**
     * Calendar heatmap data (count & status for each attendance day in a year)
     */
    @GetMapping("/student/{id}/attendance/heatmap")
    public ResponseEntity<?> getHeatmapData(
            @PathVariable Integer id,
            @RequestParam(required = false) Integer year) {
        try {
            int queryYear = (year != null && year > 2000) ? year : LocalDate.now().getYear();
            List<HeatmapDayDTO> heatmap = studentPortalService.getHeatmapData(id, queryYear);
            return ResponseEntity.ok(heatmap);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Unable to fetch heatmap data: " + e.getMessage()));
        }
    }

    /**
     * Self-service student registration with optional face vector embeddings
     */
    @PostMapping("/enroll")
    public ResponseEntity<?> selfEnrollStudent(@RequestBody SelfEnrollRequest request) {
        try {
            StudentProfileDTO student = studentPortalService.selfEnrollStudent(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(student);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to enroll student: " + e.getMessage()));
        }
    }

    /**
     * Submit leave request
     */
    @PostMapping("/student/{id}/leave")
    public ResponseEntity<?> submitLeaveRequest(
            @PathVariable Integer id,
            @RequestBody LeaveRequestDTO request) {
        try {
            LeaveRequestDTO submitted = studentPortalService.submitLeaveRequest(id, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(submitted);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to submit leave request: " + e.getMessage()));
        }
    }

    /**
     * List leave requests for a student
     */
    @GetMapping("/student/{id}/leave")
    public ResponseEntity<?> getLeaveRequests(@PathVariable Integer id) {
        try {
            List<LeaveRequestDTO> leaves = studentPortalService.getLeaveRequests(id);
            return ResponseEntity.ok(leaves);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch leave requests: " + e.getMessage()));
        }
    }
}
