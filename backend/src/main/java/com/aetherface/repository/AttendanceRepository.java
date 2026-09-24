package com.aetherface.repository;

import com.aetherface.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Integer> {

    List<Attendance> findByAttendanceDateOrderByAttendanceTimeDesc(LocalDate date);

    Optional<Attendance> findByStudent_StudentIdAndAttendanceDate(Integer studentId, LocalDate date);

    long countByAttendanceDate(LocalDate date);

    @Query("SELECT a FROM Attendance a JOIN FETCH a.student s LEFT JOIN FETCH a.course c ORDER BY a.attendanceDate DESC, a.attendanceTime DESC")
    List<Attendance> findTop50RecentAttendance();
}
