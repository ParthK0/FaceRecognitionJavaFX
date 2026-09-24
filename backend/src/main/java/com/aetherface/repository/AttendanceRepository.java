package com.aetherface.repository;

import com.aetherface.entity.Attendance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Integer> {

    @Query("SELECT a FROM Attendance a JOIN FETCH a.student s LEFT JOIN FETCH a.course c " +
           "WHERE a.attendanceDate = :date ORDER BY a.attendanceTime DESC")
    List<Attendance> findByAttendanceDateWithDetails(@Param("date") LocalDate date);

    Optional<Attendance> findByStudent_StudentIdAndAttendanceDate(Integer studentId, LocalDate date);

    long countByAttendanceDate(LocalDate date);

    @Query(value = "SELECT a FROM Attendance a JOIN FETCH a.student s LEFT JOIN FETCH a.course c " +
                   "ORDER BY a.attendanceDate DESC, a.attendanceTime DESC",
           countQuery = "SELECT COUNT(a) FROM Attendance a")
    Page<Attendance> findRecentAttendancePaginated(Pageable pageable);

    @Query("SELECT a FROM Attendance a JOIN FETCH a.student s LEFT JOIN FETCH a.course c " +
           "WHERE (:startDate IS NULL OR a.attendanceDate >= :startDate) " +
           "AND (:endDate IS NULL OR a.attendanceDate <= :endDate) " +
           "ORDER BY a.attendanceDate DESC, a.attendanceTime DESC")
    List<Attendance> findForExport(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
