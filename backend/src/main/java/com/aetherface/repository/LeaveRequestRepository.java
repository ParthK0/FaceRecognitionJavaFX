package com.aetherface.repository;

import com.aetherface.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Integer> {

    @Query("SELECT lr FROM LeaveRequest lr JOIN FETCH lr.student s LEFT JOIN FETCH lr.reviewedBy u " +
           "WHERE lr.student.studentId = :studentId ORDER BY lr.createdAt DESC")
    List<LeaveRequest> findByStudent_StudentIdOrderByCreatedAtDesc(@Param("studentId") Integer studentId);

    @Query("SELECT lr FROM LeaveRequest lr JOIN FETCH lr.student s LEFT JOIN FETCH lr.reviewedBy u " +
           "ORDER BY lr.createdAt DESC")
    List<LeaveRequest> findAllWithDetails();
}
