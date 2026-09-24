package com.aetherface.service;

import com.aetherface.entity.Course;
import com.aetherface.entity.FaceEmbedding;
import com.aetherface.entity.Student;
import com.aetherface.repository.CourseRepository;
import com.aetherface.repository.FaceEmbeddingRepository;
import com.aetherface.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final FaceEmbeddingRepository embeddingRepository;

    public StudentService(
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            FaceEmbeddingRepository embeddingRepository) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.embeddingRepository = embeddingRepository;
    }

    public List<Student> getAllActiveStudents() {
        return studentRepository.findByActiveTrue();
    }

    public Student getStudentById(Integer id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + id));
    }

    @Transactional
    public Student registerStudent(
            String admissionNumber,
            String rollNumber,
            String fullName,
            Integer courseId,
            Integer semester,
            String academicYear,
            String email,
            String phone,
            List<String> vectorStrings) {

        studentRepository.findByAdmissionNumber(admissionNumber).ifPresent(s -> {
            throw new IllegalArgumentException("Student with admission number already exists: " + admissionNumber);
        });

        Course course = null;
        if (courseId != null) {
            course = courseRepository.findById(courseId).orElse(null);
        }

        Student student = new Student(
                admissionNumber,
                rollNumber,
                fullName,
                course,
                semester != null ? semester : 1,
                academicYear != null ? academicYear : "2025-2026"
        );
        student.setEmail(email);
        student.setPhone(phone);

        Student savedStudent = studentRepository.save(student);

        // Save embeddings for vector similarity search
        if (vectorStrings != null && !vectorStrings.isEmpty()) {
            for (String vecStr : vectorStrings) {
                FaceEmbedding embedding = new FaceEmbedding(
                        savedStudent,
                        vecStr,
                        "ArcFace-ONNX",
                        512
                );
                embedding.setQualityScore(0.98f);
                embeddingRepository.save(embedding);
            }
        }

        return savedStudent;
    }
}
