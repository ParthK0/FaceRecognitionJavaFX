package com.aetherface.controller;

import com.aetherface.dto.StudentRequest;
import com.aetherface.dto.StudentResponse;
import com.aetherface.entity.Student;
import com.aetherface.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public ResponseEntity<List<StudentResponse>> getAllStudents(
            @RequestParam(required = false) String search) {
        List<Student> students;
        if (search != null && !search.trim().isEmpty()) {
            students = studentService.getActiveStudentsPaginated(
                    search.trim(),
                    org.springframework.data.domain.PageRequest.of(0, 100)
            ).getContent();
        } else {
            students = studentService.getAllActiveStudents();
        }

        List<StudentResponse> result = students.stream()
                .map(StudentResponse::fromEntity)
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping("/register")
    public ResponseEntity<com.aetherface.dto.StudentRegistrationResponse> registerStudent(@Valid @RequestBody StudentRequest payload) {
        String admissionNo = payload.getAdmissionNo();
        if (admissionNo == null || admissionNo.trim().isEmpty()) {
            admissionNo = "ADM-" + payload.getRollNo();
        }

        Student student = studentService.registerStudent(
                admissionNo,
                payload.getRollNo(),
                payload.getName(),
                payload.getCourseId(),
                payload.getSemester(),
                payload.getAcademicYear(),
                payload.getEmail(),
                payload.getPhone(),
                payload.getVectors()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(new com.aetherface.dto.StudentRegistrationResponse(
                "SUCCESS",
                student.getStudentId(),
                student.getFullName()
        ));
    }
}
