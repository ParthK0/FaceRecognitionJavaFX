package com.myapp.util;

import com.myapp.model.Attendance;

import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

/**
 * Enterprise Report Export Utility.
 * Exports attendance records to standardized CSV formats for integration with educational ERPs.
 */
public class ReportExportUtil {

    /**
     * Export attendance list to CSV file
     */
    public static boolean exportAttendanceToCSV(List<Attendance> records, File targetFile) {
        if (records == null || targetFile == null) return false;

        try (PrintWriter writer = new PrintWriter(new FileWriter(targetFile))) {
            // Write CSV Header
            writer.println("Attendance ID,Student ID,Student Name,Admission No,Course Name,Date,Time,Session Type,Status,Marked By,Remarks");

            for (Attendance a : records) {
                writer.printf("%d,%d,\"%s\",\"%s\",\"%s\",%s,%s,\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        a.getAttendanceId(),
                        a.getStudentId(),
                        escapeCsv(a.getStudentName()),
                        escapeCsv(a.getAdmissionNumber()),
                        escapeCsv(a.getCourseName()),
                        a.getAttendanceDate() != null ? a.getAttendanceDate().toString() : "",
                        a.getAttendanceTime() != null ? a.getAttendanceTime().toString() : "",
                        escapeCsv(a.getSessionType() != null ? a.getSessionType().getDisplayName() : ""),
                        escapeCsv(a.getStatus() != null ? a.getStatus().getDisplayName() : ""),
                        escapeCsv(a.getMarkedBy()),
                        escapeCsv(a.getRemarks())
                );
            }
            writer.flush();
            System.out.println("✓ Attendance report exported successfully to: " + targetFile.getAbsolutePath());
            return true;
        } catch (IOException e) {
            System.err.println("✗ Failed to export CSV report: " + e.getMessage());
            return false;
        }
    }

    private static String escapeCsv(String str) {
        if (str == null) return "";
        return str.replace("\"", "\"\"");
    }
}
