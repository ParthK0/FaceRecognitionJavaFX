package com.aetherface.repository;

import com.aetherface.entity.Faculty;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FacultyRepository extends JpaRepository<Faculty, Long> {

    @EntityGraph(attributePaths = {"department"})
    List<Faculty> findByCollege_CollegeIdAndActiveTrueOrderByCreatedAtDesc(Long collegeId);

    long countByCollege_CollegeIdAndActiveTrue(Long collegeId);

    Optional<Faculty> findByEmailIgnoreCase(String email);
}
