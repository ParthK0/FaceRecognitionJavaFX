package com.aetherface.controller;

import com.aetherface.dto.*;
import com.aetherface.entity.College;
import com.aetherface.entity.Student;
import com.aetherface.service.CollegePortalService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/college")
public class CollegePortalController {

    private final CollegePortalService collegePortalService;

    public CollegePortalController(CollegePortalService collegePortalService) {
        this.collegePortalService = collegePortalService;
    }

    /**
     * Self-provision a new college institution
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerCollege(@Valid @RequestBody CollegeRegisterRequest req) {
        try {
            College college = collegePortalService.registerCollege(req);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "message", "Institution '" + college.getName() + "' registered successfully!",
                    "collegeId", college.getCollegeId(),
                    "code", college.getCode(),
                    "email", college.getEmail(),
                    "adminName", college.getAdminName()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to register institution: " + e.getMessage()));
        }
    }

    /**
     * College administrative authentication
     */
    @PostMapping("/login")
    public ResponseEntity<?> loginCollege(@Valid @RequestBody CollegeLoginRequest req) {
        try {
            Map<String, Object> resp = collegePortalService.loginCollege(req);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Login authentication failed: " + e.getMessage()));
        }
    }

    /**
     * Live Dashboard KPI Telemetry
     */
    @GetMapping("/{id}/dashboard")
    public ResponseEntity<?> getDashboard(@PathVariable Long id) {
        try {
            CollegeDashboardDTO dto = collegePortalService.getDashboard(id);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to load dashboard: " + e.getMessage()));
        }
    }

    /**
     * College Student Directory
     */
    @GetMapping("/{id}/students")
    public ResponseEntity<?> getStudents(
            @PathVariable Long id,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        try {
            Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)));
            Page<StudentResponse> students = collegePortalService.getStudents(id, query, pageable);
            return ResponseEntity.ok(students);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to load student directory: " + e.getMessage()));
        }
    }

    /**
     * Enroll individual student
     */
    @PostMapping("/{id}/students")
    public ResponseEntity<?> addStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentRequest req) {
        try {
            Student student = collegePortalService.addStudent(id, req);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "message", "Student enrolled successfully!",
                    "studentId", student.getStudentId(),
                    "rollNumber", student.getRollNumber()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Bulk Import Students via CSV data payload
     */
    @PostMapping("/{id}/students/bulk-import")
    public ResponseEntity<?> bulkImport(
            @PathVariable Long id,
            @RequestBody List<Map<String, String>> rows) {
        try {
            Map<String, Object> result = collegePortalService.bulkImportStudents(id, rows);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Bulk import failed: " + e.getMessage()));
        }
    }

    /**
     * Delete student
     */
    @DeleteMapping("/{id}/students/{studentId}")
    public ResponseEntity<?> deleteStudent(@PathVariable Long id, @PathVariable Integer studentId) {
        try {
            collegePortalService.deleteStudent(id, studentId);
            return ResponseEntity.ok(Map.of("message", "Student removed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * List Departments
     */
    @GetMapping("/{id}/departments")
    public ResponseEntity<?> getDepartments(@PathVariable Long id) {
        try {
            List<DepartmentDTO> depts = collegePortalService.getDepartments(id);
            return ResponseEntity.ok(depts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to load departments: " + e.getMessage()));
        }
    }

    /**
     * Add Department
     */
    @PostMapping("/{id}/departments")
    public ResponseEntity<?> addDepartment(@PathVariable Long id, @RequestBody DepartmentDTO dto) {
        try {
            DepartmentDTO created = collegePortalService.addDepartment(id, dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Update Department
     */
    @PutMapping("/{id}/departments/{deptId}")
    public ResponseEntity<?> updateDepartment(
            @PathVariable Long id,
            @PathVariable Long deptId,
            @RequestBody DepartmentDTO dto) {
        try {
            DepartmentDTO updated = collegePortalService.updateDepartment(id, deptId, dto);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Delete Department
     */
    @DeleteMapping("/{id}/departments/{deptId}")
    public ResponseEntity<?> deleteDepartment(@PathVariable Long id, @PathVariable Long deptId) {
        try {
            collegePortalService.deleteDepartment(id, deptId);
            return ResponseEntity.ok(Map.of("message", "Department deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * List Faculty
     */
    @GetMapping("/{id}/faculty")
    public ResponseEntity<?> getFaculty(@PathVariable Long id) {
        try {
            List<FacultyDTO> faculty = collegePortalService.getFaculty(id);
            return ResponseEntity.ok(faculty);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to load faculty: " + e.getMessage()));
        }
    }

    /**
     * Add Faculty
     */
    @PostMapping("/{id}/faculty")
    public ResponseEntity<?> addFaculty(@PathVariable Long id, @RequestBody FacultyDTO dto) {
        try {
            FacultyDTO created = collegePortalService.addFaculty(id, dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Delete Faculty
     */
    @DeleteMapping("/{id}/faculty/{facId}")
    public ResponseEntity<?> deleteFaculty(@PathVariable Long id, @PathVariable Long facId) {
        try {
            collegePortalService.deleteFaculty(id, facId);
            return ResponseEntity.ok(Map.of("message", "Faculty member removed"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Update College Settings
     */
    @PutMapping("/{id}/settings")
    public ResponseEntity<?> updateSettings(@PathVariable Long id, @RequestBody Map<String, Object> settings) {
        try {
            College updated = collegePortalService.updateSettings(id, settings);
            return ResponseEntity.ok(Map.of(
                    "message", "Settings updated successfully!",
                    "matchingThreshold", updated.getMatchingThreshold(),
                    "livenessPolicy", updated.getLivenessPolicy(),
                    "timezone", updated.getTimezone()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
