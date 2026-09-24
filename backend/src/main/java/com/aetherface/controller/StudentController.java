package com.aetherface.controller;

import com.aetherface.entity.Student;
import com.aetherface.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllStudents() {
        List<Student> students = studentService.getAllActiveStudents();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Student s : students) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", s.getStudentId());
            map.put("name", s.getFullName());
            map.put("rollNo", s.getRollNumber());
            map.put("admissionNo", s.getAdmissionNumber());
            map.put("course", s.getCourse() != null ? s.getCourse().getCourseName() : "General");
            map.put("status", s.getActive() ? "Active" : "Inactive");
            result.add(map);
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerStudent(@RequestBody Map<String, Object> payload) {
        try {
            String name = (String) payload.get("name");
            String rollNo = (String) payload.get("rollNo");
            String admissionNo = (String) payload.get("admissionNo");
            if (admissionNo == null || admissionNo.trim().isEmpty()) {
                admissionNo = "ADM-" + rollNo;
            }
            String email = (String) payload.get("email");
            String phone = (String) payload.get("phone");

            @SuppressWarnings("unchecked")
            List<String> vectors = (List<String>) payload.get("vectors");

            Student student = studentService.registerStudent(
                    admissionNo,
                    rollNo,
                    name,
                    null,
                    1,
                    "2025-2026",
                    email,
                    phone,
                    vectors
            );

            return ResponseEntity.ok(Map.of(
                    "status", "SUCCESS",
                    "studentId", student.getStudentId(),
                    "name", student.getFullName()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
