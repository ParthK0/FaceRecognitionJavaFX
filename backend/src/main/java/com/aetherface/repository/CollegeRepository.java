package com.aetherface.repository;

import com.aetherface.entity.College;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CollegeRepository extends JpaRepository<College, Long> {

    Optional<College> findByCodeIgnoreCase(String code);

    Optional<College> findByEmailIgnoreCase(String email);

    boolean existsByCodeIgnoreCase(String code);

    boolean existsByEmailIgnoreCase(String email);
}
