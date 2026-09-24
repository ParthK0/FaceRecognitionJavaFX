package com.aetherface.service;

import com.aetherface.dto.*;
import com.aetherface.entity.Attendance;
import com.aetherface.entity.Course;
import com.aetherface.entity.LeaveRequest;
import com.aetherface.entity.Student;
import com.aetherface.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class StudentPortalService {

    private final StudentRepository studentRepository;
    private final AttendanceRepository attendanceRepository;
    private final FaceEmbeddingRepository faceEmbeddingRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final CourseRepository courseRepository;
    private final StudentService studentService;

    public StudentPortalService(
            StudentRepository studentRepository,
            AttendanceRepository attendanceRepository,
            FaceEmbeddingRepository faceEmbeddingRepository,
            LeaveRequestRepository leaveRequestRepository,
            CourseRepository courseRepository,
            StudentService studentService) {
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
        this.faceEmbeddingRepository = faceEmbeddingRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.courseRepository = courseRepository;
        this.studentService = studentService;
    }

    public StudentProfileDTO getStudentProfile(String rollNumber) {
        Student student = studentRepository.findByRollNumber(rollNumber.trim())
                .or(() -> studentRepository.findByAdmissionNumber(rollNumber.trim()))
                .orElseThrow(() -> new IllegalArgumentException("No student found with Roll / Admission Number: " + rollNumber));

        boolean hasEmbedding = !faceEmbeddingRepository.findByStudent_StudentId(student.getStudentId()).isEmpty();

        List<Object[]> statusCounts = attendanceRepository.countByStatusForStudent(student.getStudentId());
        long totalRecords = 0;
        long presentRecords = 0;
        for (Object[] row : statusCounts) {
            String status = row[0] != null ? row[0].toString() : "";
            long count = ((Number) row[1]).longValue();
            totalRecords += count;
            if ("PRESENT".equalsIgnoreCase(status) || "LATE".equalsIgnoreCase(status)) {
                presentRecords += count;
            }
        }

        double percentage = totalRecords > 0 ? Math.round((presentRecords * 1000.0) / totalRecords) / 10.0 : 100.0;
        StreakResult streak = calculateStreak(student.getStudentId());

        StudentProfileDTO dto = new StudentProfileDTO();
        dto.setStudentId(student.getStudentId());
        dto.setAdmissionNumber(student.getAdmissionNumber());
        dto.setRollNumber(student.getRollNumber());
        dto.setFullName(student.getFullName());
        dto.setCourseName(student.getCourse() != null ? student.getCourse().getCourseName() : "General Program");
        dto.setDepartment(student.getCourse() != null ? student.getCourse().getDepartment() : "General");
        dto.setSemester(student.getSemester());
        dto.setAcademicYear(student.getAcademicYear());
        dto.setEmail(student.getEmail());
        dto.setPhone(student.getPhone());
        dto.setAttendancePercentage(percentage);
        dto.setCurrentStreak(streak.currentStreak);
        dto.setLongestStreak(streak.longestStreak);
        dto.setBiometricEnrolled(hasEmbedding);
        dto.setCreatedAt(student.getCreatedAt());

        return dto;
    }

    public Page<AttendanceResponse> getAttendanceHistory(
            Integer studentId,
            LocalDate startDate,
            LocalDate endDate,
            Pageable pageable) {
        Page<Attendance> page = attendanceRepository.findByStudentIdFiltered(studentId, startDate, endDate, pageable);
        return page.map(AttendanceResponse::fromEntity);
    }

    public AttendanceSummaryDTO getAttendanceSummary(Integer studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));

        List<Object[]> statusCounts = attendanceRepository.countByStatusForStudent(studentId);
        long present = 0;
        long late = 0;
        long absent = 0;
        long excused = 0;
        long total = 0;

        for (Object[] row : statusCounts) {
            String status = row[0] != null ? row[0].toString() : "";
            long count = ((Number) row[1]).longValue();
            total += count;
            if ("PRESENT".equalsIgnoreCase(status)) {
                present += count;
            } else if ("LATE".equalsIgnoreCase(status)) {
                late += count;
            } else if ("ABSENT".equalsIgnoreCase(status)) {
                absent += count;
            } else if ("EXCUSED".equalsIgnoreCase(status)) {
                excused += count;
            }
        }

        double percentage = total > 0 ? Math.round(((present + late) * 1000.0) / total) / 10.0 : 100.0;
        StreakResult streak = calculateStreak(studentId);

        // Monthly Breakdown for current year
        int currentYear = LocalDate.now().getYear();
        List<Object[]> monthlyRows = attendanceRepository.monthlyBreakdown(studentId, currentYear);
        Map<Integer, MonthlyBreakdownDTO> monthMap = new LinkedHashMap<>();

        // Initialize months up to current month
        int currentMonthValue = LocalDate.now().getMonthValue();
        for (int m = 1; m <= currentMonthValue; m++) {
            String monthName = Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            monthMap.put(m, new MonthlyBreakdownDTO(m, monthName, currentYear, 0, 0, 0, 0));
        }

        for (Object[] row : monthlyRows) {
            int m = ((Number) row[0]).intValue();
            String status = row[1] != null ? row[1].toString() : "";
            long count = ((Number) row[2]).longValue();

            MonthlyBreakdownDTO mDto = monthMap.computeIfAbsent(m, k -> {
                String mName = Month.of(k).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
                return new MonthlyBreakdownDTO(k, mName, currentYear, 0, 0, 0, 0);
            });

            if ("PRESENT".equalsIgnoreCase(status)) {
                mDto.setPresentCount(mDto.getPresentCount() + count);
            } else if ("LATE".equalsIgnoreCase(status)) {
                mDto.setLateCount(mDto.getLateCount() + count);
            } else if ("ABSENT".equalsIgnoreCase(status)) {
                mDto.setAbsentCount(mDto.getAbsentCount() + count);
            } else if ("EXCUSED".equalsIgnoreCase(status)) {
                mDto.setExcusedCount(mDto.getExcusedCount() + count);
            }
        }

        AttendanceSummaryDTO summary = new AttendanceSummaryDTO();
        summary.setTotalDays(total);
        summary.setPresentDays(present);
        summary.setLateDays(late);
        summary.setAbsentDays(absent);
        summary.setExcusedDays(excused);
        summary.setAttendancePercentage(percentage);
        summary.setCurrentStreak(streak.currentStreak);
        summary.setLongestStreak(streak.longestStreak);
        summary.setMonthlyBreakdown(new ArrayList<>(monthMap.values()));

        return summary;
    }

    public List<HeatmapDayDTO> getHeatmapData(Integer studentId, int year) {
        List<Object[]> rows = attendanceRepository.heatmapDataForStudent(studentId, year);
        List<HeatmapDayDTO> results = new ArrayList<>();

        for (Object[] row : rows) {
            LocalDate date;
            if (row[0] instanceof Date sqlDate) {
                date = sqlDate.toLocalDate();
            } else if (row[0] instanceof LocalDate ld) {
                date = ld;
            } else {
                date = LocalDate.parse(row[0].toString());
            }

            String status = row[1] != null ? row[1].toString() : "PRESENT";
            long count = ((Number) row[2]).longValue();

            results.add(new HeatmapDayDTO(date, count, status));
        }

        return results;
    }

    @Transactional
    public StudentProfileDTO selfEnrollStudent(SelfEnrollRequest request) {
        if (request.getRollNumber() == null || request.getRollNumber().trim().isEmpty()) {
            throw new IllegalArgumentException("Roll Number is required for enrollment");
        }
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()) {
            throw new IllegalArgumentException("Full Name is required for enrollment");
        }

        String rollNumber = request.getRollNumber().trim();
        Optional<Student> existing = studentRepository.findByRollNumber(rollNumber);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("A student with Roll Number " + rollNumber + " is already registered.");
        }

        String admissionNumber = request.getAdmissionNumber();
        if (admissionNumber == null || admissionNumber.trim().isEmpty()) {
            admissionNumber = "ADM-" + rollNumber;
        }

        Student student = studentService.registerStudent(
                admissionNumber.trim(),
                rollNumber,
                request.getFullName().trim(),
                request.getCourseId(),
                request.getSemester() != null ? request.getSemester() : 1,
                request.getAcademicYear() != null ? request.getAcademicYear() : "2025-2026",
                request.getEmail(),
                request.getPhone(),
                request.getVectors() != null ? request.getVectors() : Collections.emptyList()
        );

        return getStudentProfile(student.getRollNumber());
    }

    @Transactional
    public LeaveRequestDTO submitLeaveRequest(Integer studentId, LeaveRequestDTO dto) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));

        if (dto.getStartDate() == null || dto.getEndDate() == null) {
            throw new IllegalArgumentException("Start date and End date are required for leave request");
        }
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new IllegalArgumentException("End date cannot be earlier than start date");
        }

        LeaveRequest leaveRequest = new LeaveRequest(
                student,
                dto.getStartDate(),
                dto.getEndDate(),
                dto.getReason(),
                dto.getDocumentUrl()
        );

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        return LeaveRequestDTO.fromEntity(saved);
    }

    public List<LeaveRequestDTO> getLeaveRequests(Integer studentId) {
        List<LeaveRequest> list = leaveRequestRepository.findByStudent_StudentIdOrderByCreatedAtDesc(studentId);
        List<LeaveRequestDTO> dtos = new ArrayList<>();
        for (LeaveRequest lr : list) {
            dtos.add(LeaveRequestDTO.fromEntity(lr));
        }
        return dtos;
    }

    // ==========================================
    // Streak Calculation Helper
    // ==========================================

    private record StreakResult(int currentStreak, int longestStreak) {}

    private StreakResult calculateStreak(Integer studentId) {
        List<LocalDate> dates = attendanceRepository.findPresentDatesOrdered(studentId);
        if (dates.isEmpty()) {
            return new StreakResult(0, 0);
        }

        // De-duplicate dates in order
        Set<LocalDate> distinctDateSet = new LinkedHashSet<>(dates);
        List<LocalDate> sortedDates = new ArrayList<>(distinctDateSet);

        LocalDate today = LocalDate.now();
        int currentStreak = 0;
        int longestStreak = 0;
        int tempStreak = 0;

        // Check if latest attendance was today or yesterday (or Friday if today is Monday)
        LocalDate latest = sortedDates.get(0);
        long daysSinceLast = ChronoUnit.DAYS.between(latest, today);
        boolean isCurrentActive = daysSinceLast == 0 || daysSinceLast == 1 ||
                (today.getDayOfWeek() == DayOfWeek.MONDAY && daysSinceLast <= 3);

        for (int i = 0; i < sortedDates.size(); i++) {
            if (i == 0) {
                tempStreak = 1;
            } else {
                LocalDate prev = sortedDates.get(i - 1);
                LocalDate curr = sortedDates.get(i);
                long gap = ChronoUnit.DAYS.between(curr, prev);

                // Allow weekend skip (Friday to Monday gap is 3 days)
                boolean isConsecutive = (gap == 1) ||
                        (gap == 3 && prev.getDayOfWeek() == DayOfWeek.MONDAY && curr.getDayOfWeek() == DayOfWeek.FRIDAY);

                if (isConsecutive) {
                    tempStreak++;
                } else {
                    if (i == 1 && isCurrentActive) {
                        currentStreak = 1;
                    }
                    tempStreak = 1;
                }
            }

            if (tempStreak > longestStreak) {
                longestStreak = tempStreak;
            }

            if (isCurrentActive && i == tempStreak - 1) {
                currentStreak = tempStreak;
            }
        }

        return new StreakResult(currentStreak, Math.max(currentStreak, longestStreak));
    }
}
