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

    // ==========================================
    // Student Portal Queries
    // ==========================================

    @Query(value = "SELECT a FROM Attendance a JOIN FETCH a.student s LEFT JOIN FETCH a.course c " +
                   "WHERE s.studentId = :studentId " +
                   "AND (CAST(:startDate AS date) IS NULL OR a.attendanceDate >= :startDate) " +
                   "AND (CAST(:endDate AS date) IS NULL OR a.attendanceDate <= :endDate) " +
                   "ORDER BY a.attendanceDate DESC, a.attendanceTime DESC",
           countQuery = "SELECT COUNT(a) FROM Attendance a " +
                        "WHERE a.student.studentId = :studentId " +
                        "AND (CAST(:startDate AS date) IS NULL OR a.attendanceDate >= :startDate) " +
                        "AND (CAST(:endDate AS date) IS NULL OR a.attendanceDate <= :endDate)")
    Page<Attendance> findByStudentIdFiltered(
            @Param("studentId") Integer studentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            Pageable pageable);

    @Query("SELECT a.status, COUNT(a) FROM Attendance a " +
           "WHERE a.student.studentId = :studentId GROUP BY a.status")
    List<Object[]> countByStatusForStudent(@Param("studentId") Integer studentId);

    @Query(value = "SELECT CAST(EXTRACT(MONTH FROM attendance_date) AS INTEGER) AS m, status, COUNT(*) " +
                   "FROM attendance WHERE student_id = :studentId " +
                   "AND EXTRACT(YEAR FROM attendance_date) = :year " +
                   "GROUP BY EXTRACT(MONTH FROM attendance_date), status " +
                   "ORDER BY m", nativeQuery = true)
    List<Object[]> monthlyBreakdown(@Param("studentId") Integer studentId, @Param("year") int year);

    @Query(value = "SELECT attendance_date, status, COUNT(*) FROM attendance " +
                   "WHERE student_id = :studentId AND EXTRACT(YEAR FROM attendance_date) = :year " +
                   "GROUP BY attendance_date, status ORDER BY attendance_date ASC", nativeQuery = true)
    List<Object[]> heatmapDataForStudent(@Param("studentId") Integer studentId, @Param("year") int year);

    @Query("SELECT DISTINCT a.attendanceDate FROM Attendance a " +
           "WHERE a.student.studentId = :studentId AND a.status = 'PRESENT' " +
           "ORDER BY a.attendanceDate DESC")
    List<LocalDate> findPresentDatesOrdered(@Param("studentId") Integer studentId);

    // ==========================================
    // College Administration Portal Queries
    // ==========================================

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.attendanceDate = :date AND (a.student.college.collegeId = :collegeId OR a.student.college IS NULL)")
    long countTodayForCollege(@Param("date") LocalDate date, @Param("collegeId") Long collegeId);

    @Query(value = "SELECT a.attendance_date, COUNT(a.attendance_id) " +
                   "FROM attendance a JOIN students s ON a.student_id = s.student_id " +
                   "WHERE (s.college_id = :collegeId OR s.college_id IS NULL) " +
                   "AND a.attendance_date >= :startDate AND a.attendance_date <= :endDate " +
                   "GROUP BY a.attendance_date ORDER BY a.attendance_date ASC", nativeQuery = true)
    List<Object[]> dailyTrendForCollege(@Param("collegeId") Long collegeId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query(value = "SELECT COALESCE(d.name, 'General'), COUNT(a.attendance_id) " +
                   "FROM attendance a " +
                   "JOIN students s ON a.student_id = s.student_id " +
                   "LEFT JOIN departments d ON s.department_id = d.department_id " +
                   "WHERE (s.college_id = :collegeId OR s.college_id IS NULL) AND a.attendance_date = :date " +
                   "GROUP BY d.name", nativeQuery = true)
    List<Object[]> departmentBreakdownForCollege(@Param("collegeId") Long collegeId, @Param("date") LocalDate date);

    @Query("SELECT a FROM Attendance a JOIN FETCH a.student s LEFT JOIN FETCH a.course c " +
           "WHERE (s.college.collegeId = :collegeId OR s.college IS NULL) " +
           "ORDER BY a.attendanceDate DESC, a.attendanceTime DESC")
    List<Attendance> findRecentForCollege(@Param("collegeId") Long collegeId, Pageable pageable);
}

