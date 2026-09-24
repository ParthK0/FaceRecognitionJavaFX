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
    private final BiometricSecurityService biometricSecurityService;

    public StudentService(
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            FaceEmbeddingRepository embeddingRepository,
            BiometricSecurityService biometricSecurityService) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.embeddingRepository = embeddingRepository;
        this.biometricSecurityService = biometricSecurityService;
    }

    public List<Student> getAllActiveStudents() {
        return studentRepository.findByActiveTrue();
    }

    public org.springframework.data.domain.Page<Student> getActiveStudentsPaginated(String search, org.springframework.data.domain.Pageable pageable) {
        if (search != null && !search.trim().isEmpty()) {
            return studentRepository.searchActiveStudents(search.trim(), pageable);
        }
        return studentRepository.findByActiveTrue(pageable);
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

        // Save embeddings for vector similarity search with AES-256-GCM encrypted vault backup
        if (vectorStrings != null && !vectorStrings.isEmpty()) {
            for (String vecStr : vectorStrings) {
                biometricSecurityService.validateVectorIntegrity(vecStr, 512);
                byte[] encryptedVault = biometricSecurityService.encryptVectorString(vecStr);

                FaceEmbedding embedding = new FaceEmbedding(
                        savedStudent,
                        vecStr,
                        "ArcFace-ONNX",
                        512
                );
                embedding.setQualityScore(0.98f);
                embedding.setEncryptedVaultData(encryptedVault);
                embeddingRepository.save(embedding);
            }
        }

        return savedStudent;
    }
}
