package com.aetherface.repository;

import com.aetherface.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {

    List<Department> findByCollege_CollegeIdOrderByCreatedAtAsc(Long collegeId);

    Optional<Department> findByCollege_CollegeIdAndCodeIgnoreCase(Long collegeId, String code);

    long countByCollege_CollegeId(Long collegeId);
}
