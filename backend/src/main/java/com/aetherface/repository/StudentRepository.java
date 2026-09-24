package com.aetherface.repository;

import com.aetherface.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Integer> {

    Optional<Student> findByAdmissionNumber(String admissionNumber);

    Optional<Student> findByRollNumber(String rollNumber);

    @EntityGraph(attributePaths = {"course"})
    List<Student> findByActiveTrue();

    @EntityGraph(attributePaths = {"course"})
    Page<Student> findByActiveTrue(Pageable pageable);

    @Query("SELECT s FROM Student s LEFT JOIN FETCH s.course c WHERE s.active = true AND " +
           "(LOWER(s.fullName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.rollNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.admissionNumber) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Student> searchActiveStudents(@Param("query") String query, Pageable pageable);

    @EntityGraph(attributePaths = {"course", "department"})
    List<Student> findByCollege_CollegeIdAndActiveTrue(Long collegeId);

    @EntityGraph(attributePaths = {"course", "department"})
    Page<Student> findByCollege_CollegeIdAndActiveTrue(Long collegeId, Pageable pageable);

    @Query("SELECT s FROM Student s LEFT JOIN FETCH s.course c LEFT JOIN FETCH s.department d WHERE s.active = true AND s.college.collegeId = :collegeId AND " +
           "(LOWER(s.fullName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.rollNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.admissionNumber) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Student> searchCollegeStudents(@Param("collegeId") Long collegeId, @Param("query") String query, Pageable pageable);

    long countByCollege_CollegeIdAndActiveTrue(Long collegeId);

    long countByActiveTrue();
}
