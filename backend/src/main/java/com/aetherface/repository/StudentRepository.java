package com.aetherface.repository;

import com.aetherface.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Integer> {
    Optional<Student> findByAdmissionNumber(String admissionNumber);
    Optional<Student> findByRollNumber(String rollNumber);
    List<Student> findByActiveTrue();
    long countByActiveTrue();
}
