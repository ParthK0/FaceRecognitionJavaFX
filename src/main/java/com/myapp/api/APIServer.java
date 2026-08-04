package com.myapp.api;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import com.myapp.dao.AttendanceDAO;
import com.myapp.dao.FaceEmbeddingDAO;
import com.myapp.dao.StudentDAO;
import com.myapp.ml.DeepLearningRecognizer;
import com.myapp.model.Attendance;
import com.myapp.model.Student;
import com.myapp.util.ReportExportUtil;
import org.bytedeco.opencv.opencv_core.Mat;
import org.bytedeco.opencv.global.opencv_imgcodecs;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Base64;
import java.util.List;
import java.util.concurrent.Executors;

/**
 * Embedded REST API Server & Static Web Host.
 * Listens on port 8080 to serve the modern Web Application frontend and handle recognition requests.
 */
public class APIServer {

    private static final int PORT = 8080;
    private static DeepLearningRecognizer recognizer;
    private static StudentDAO studentDAO;
    private static AttendanceDAO attendanceDAO;
    private static FaceEmbeddingDAO embeddingDAO;

    public static void main(String[] args) {
        startServer();
    }

    public static void startServer() {
        try {
            studentDAO = new StudentDAO();
            attendanceDAO = new AttendanceDAO();
            embeddingDAO = new FaceEmbeddingDAO();
            recognizer = new DeepLearningRecognizer();

            HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

            // API Endpoints
            server.createContext("/api/stats", new StatsHandler());
            server.createContext("/api/students/register", new RegisterStudentHandler());
            server.createContext("/api/students", new StudentsHandler());
            server.createContext("/api/attendance", new AttendanceHandler());
            server.createContext("/api/recognize", new RecognizeHandler());
            server.createContext("/api/export/csv", new ExportCsvHandler());

            // Static Web File Host
            server.createContext("/", new StaticFileHandler());

            server.setExecutor(Executors.newFixedThreadPool(10));
            server.start();

            System.out.println("╔═══════════════════════════════════════════════════════════════╗");
            System.out.println("║   FACE RECOGNITION WEB REST API SERVER ONLINE                 ║");
            System.out.println("╠═══════════════════════════════════════════════════════════════╣");
            System.out.println("║ Web Dashboard: http://localhost:" + PORT + "                          ║");
            System.out.println("║ REST API URL:  http://localhost:" + PORT + "/api                      ║");
            System.out.println("╚═══════════════════════════════════════════════════════════════╝");

        } catch (Exception e) {
            System.err.println("✗ Failed to start Web API Server: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // CORS & Response Helper
    private static void sendJsonResponse(HttpExchange exchange, int statusCode, String jsonResponse) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");

        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        byte[] bytes = jsonResponse.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    // GET /api/stats Handler
    static class StatsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            try {
                int totalStudents = studentDAO.getAllStudents().size();
                int totalEmbeddings = embeddingDAO.getTotalEmbeddingCount();
                int totalAttendanceToday = attendanceDAO.getTodayAttendance().size();

                String json = String.format(
                    "{\"totalStudents\": %d, \"totalEmbeddings\": %d, \"attendanceToday\": %d, \"status\": \"ACTIVE\"}",
                    totalStudents, totalEmbeddings, totalAttendanceToday
                );
                sendJsonResponse(exchange, 200, json);
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, "{\"error\":\"" + e.getMessage() + "\"}");
            }
        }
    }

    // GET /api/students Handler
    static class StudentsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            try {
                List<Student> students = studentDAO.getAllStudents();
                StringBuilder json = new StringBuilder("[");
                for (int i = 0; i < students.size(); i++) {
                    Student s = students.get(i);
                    json.append(String.format(
                        "{\"id\":%d,\"name\":\"%s\",\"rollNo\":\"%s\",\"course\":\"%s\",\"status\":\"%s\"}",
                        s.getStudentId(),
                        escapeJson(s.getFullName()),
                        escapeJson(s.getRollNumber()),
                        escapeJson(s.getCourseName() != null ? s.getCourseName() : "Computer Science"),
                        s.isActive() ? "Active" : "Inactive"
                    ));
                    if (i < students.size() - 1) json.append(",");
                }
                json.append("]");
                sendJsonResponse(exchange, 200, json.toString());
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, "{\"error\":\"" + e.getMessage() + "\"}");
            }
        }
    }

    // GET /api/attendance Handler
    static class AttendanceHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            try {
                List<Attendance> records = attendanceDAO.getTodayAttendance();
                StringBuilder json = new StringBuilder("[");
                for (int i = 0; i < records.size(); i++) {
                    Attendance a = records.get(i);
                    json.append(String.format(
                        "{\"id\":%d,\"studentName\":\"%s\",\"course\":\"%s\",\"time\":\"%s\",\"status\":\"%s\"}",
                        a.getAttendanceId(),
                        escapeJson(a.getStudentName()),
                        escapeJson(a.getCourseName() != null ? a.getCourseName() : "General"),
                        a.getAttendanceTime() != null ? a.getAttendanceTime().toString() : "Now",
                        a.getStatus() != null ? a.getStatus().getDisplayName() : "PRESENT"
                    ));
                    if (i < records.size() - 1) json.append(",");
                }
                json.append("]");
                sendJsonResponse(exchange, 200, json.toString());
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, "{\"error\":\"" + e.getMessage() + "\"}");
            }
        }
    }

    // POST /api/recognize Handler (Receives Base64 frame from Browser Web Camera)
    static class RecognizeHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 204, "");
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            try (InputStream is = exchange.getRequestBody()) {
                String body = new String(is.readAllBytes(), StandardCharsets.UTF_8);
                String base64Data = extractBase64Data(body);

                if (base64Data == null || base64Data.isEmpty()) {
                    sendJsonResponse(exchange, 400, "{\"error\":\"Invalid image payload\"}");
                    return;
                }

                byte[] imageBytes = Base64.getDecoder().decode(base64Data);
                Mat mat = opencv_imgcodecs.imdecode(new Mat(imageBytes), opencv_imgcodecs.IMREAD_COLOR);

                if (mat == null || mat.empty()) {
                    sendJsonResponse(exchange, 400, "{\"error\":\"Failed to decode image frame\"}");
                    return;
                }

                DeepLearningRecognizer.RecognitionResult result = recognizer.recognize(mat);
                mat.close();

                String boxJson = "null";
                if (result != null && result.getFaceBox() != null) {
                    boxJson = String.format("{\"x\":%d,\"y\":%d,\"w\":%d,\"h\":%d}",
                        result.getFaceBox().x(), result.getFaceBox().y(),
                        result.getFaceBox().width(), result.getFaceBox().height());
                }

                if (result != null && result.isRecognized()) {
                    // Automatically mark attendance in DB
                    try {
                        Attendance att = new Attendance();
                        att.setStudentId(result.getStudentId());
                        att.setCourseId(1);
                        att.setAttendanceDate(LocalDate.now());
                        att.setAttendanceTime(LocalTime.now());
                        att.setSessionType(Attendance.SessionType.FULL_DAY);
                        att.setStatus(Attendance.AttendanceStatus.PRESENT);
                        att.setMarkedBy("Web AI Stream");
                        att.setRemarks("AI Recognized via Web Camera");
                        attendanceDAO.markAttendance(att);
                    } catch (Exception ex) {
                        System.err.println("Attendance log entry: " + ex.getMessage());
                    }

                    String json = String.format(
                        "{\"recognized\":true,\"studentId\":%d,\"studentName\":\"%s\",\"confidence\":%.2f,\"liveness\":true,\"box\":%s}",
                        result.getStudentId(),
                        escapeJson(result.getStudentName()),
                        result.getConfidence() * 100,
                        boxJson
                    );
                    sendJsonResponse(exchange, 200, json);
                } else {
                    String json = String.format("{\"recognized\":false,\"message\":\"Face not recognized or spoof detected\",\"box\":%s}", boxJson);
                    sendJsonResponse(exchange, 200, json);
                }

            } catch (Exception e) {
                sendJsonResponse(exchange, 500, "{\"error\":\"" + e.getMessage() + "\"}");
            }
        }

        private String extractBase64Data(String body) {
            if (body.contains(",")) {
                return body.substring(body.indexOf(",") + 1).replaceAll("[^A-Za-z0-9+/=]", "");
            }
            return body.replaceAll("[^A-Za-z0-9+/=]", "");
        }
    }

    // POST /api/students/register Handler
    static class RegisterStudentHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 204, "");
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }

            try (InputStream is = exchange.getRequestBody()) {
                String body = new String(is.readAllBytes(), StandardCharsets.UTF_8);

                String name = extractJsonValue(body, "name");
                String rollNo = extractJsonValue(body, "rollNo");
                String course = extractJsonValue(body, "course");
                String email = extractJsonValue(body, "email");

                if (name == null || name.trim().isEmpty() || rollNo == null || rollNo.trim().isEmpty()) {
                    sendJsonResponse(exchange, 400, "{\"error\":\"Student name and roll number are required\"}");
                    return;
                }

                // Create student entity
                Student student = new Student();
                student.setFullName(name.trim());
                student.setRollNumber(rollNo.trim());
                student.setAdmissionNumber("ADM-" + rollNo.trim());
                student.setCourseId(1);
                student.setSemester(1);
                student.setAcademicYear("2025-2026");
                student.setEmail(email != null ? email.trim() : "");
                student.setActive(true);

                int studentId = studentDAO.insertStudent(student);
                if (studentId == -1) {
                    sendJsonResponse(exchange, 500, "{\"error\":\"Failed to save student record to database\"}");
                    return;
                }

                int savedEmbeddings = 0;
                List<String> snapshots = extractJsonArray(body, "snapshots");
                for (String base64Img : snapshots) {
                    try {
                        String cleanBase64 = base64Img.contains(",") ? base64Img.substring(base64Img.indexOf(",") + 1) : base64Img;
                        cleanBase64 = cleanBase64.replaceAll("[^A-Za-z0-9+/=]", "");
                        byte[] imageBytes = Base64.getDecoder().decode(cleanBase64);
                        Mat mat = opencv_imgcodecs.imdecode(new Mat(imageBytes), opencv_imgcodecs.IMREAD_COLOR);
                        if (mat != null && !mat.empty()) {
                            org.bytedeco.opencv.opencv_core.Rect faceRect = recognizer.getFaceDetector().detectLargestFace(mat);
                            if (faceRect != null) {
                                Mat faceROI = new Mat(mat, faceRect);
                                float[] embedding = recognizer.getEmbeddingGenerator().generateEmbedding(faceROI);
                                faceROI.close();

                                if (embedding != null) {
                                    byte[] embeddingBytes = com.myapp.util.SecurityUtil.floatArrayToByteArray(embedding);
                                    boolean empSaved = embeddingDAO.saveEmbedding(studentId, embeddingBytes, "Web Snapshot Capture");
                                    if (empSaved) savedEmbeddings++;
                                }
                            }
                            mat.close();
                        }
                    } catch (Exception ex) {
                        System.err.println("Snapshot embedding processing error: " + ex.getMessage());
                    }
                }

                // Refresh VectorIndexCache
                try {
                    com.myapp.ml.VectorIndexCache.getInstance().initialize();
                } catch (Exception ex) {
                    System.err.println("Cache refresh error: " + ex.getMessage());
                }

                String json = String.format(
                    "{\"success\":true,\"studentId\":%d,\"name\":\"%s\",\"rollNo\":\"%s\",\"embeddingsSaved\":%d}",
                    studentId, escapeJson(name), escapeJson(rollNo), savedEmbeddings
                );
                sendJsonResponse(exchange, 200, json);

            } catch (Exception e) {
                sendJsonResponse(exchange, 500, "{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            }
        }

        private String extractJsonValue(String json, String key) {
            java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("\"" + key + "\":\\s*\"(.*?)\"");
            java.util.regex.Matcher matcher = pattern.matcher(json);
            if (matcher.find()) {
                return matcher.group(1);
            }
            return "";
        }

        private List<String> extractJsonArray(String json, String key) {
            List<String> result = new java.util.ArrayList<>();
            java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("\"" + key + "\":\\s*\\[(.*?)\\]", java.util.regex.Pattern.DOTALL);
            java.util.regex.Matcher matcher = pattern.matcher(json);
            if (matcher.find()) {
                String arrayContent = matcher.group(1);
                java.util.regex.Pattern itemPattern = java.util.regex.Pattern.compile("\"(.*?)\"");
                java.util.regex.Matcher itemMatcher = itemPattern.matcher(arrayContent);
                while (itemMatcher.find()) {
                    result.add(itemMatcher.group(1));
                }
            }
            return result;
        }
    }

    // GET /api/export/csv Handler
    static class ExportCsvHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            try {
                List<Attendance> records = attendanceDAO.getTodayAttendance();
                File tempFile = File.createTempFile("attendance_report_", ".csv");
                ReportExportUtil.exportAttendanceToCSV(records, tempFile);

                byte[] fileBytes = Files.readAllBytes(tempFile.toPath());
                tempFile.delete();

                exchange.getResponseHeaders().set("Content-Type", "text/csv");
                exchange.getResponseHeaders().set("Content-Disposition", "attachment; filename=\"Attendance_Report.csv\"");
                exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
                exchange.sendResponseHeaders(200, fileBytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(fileBytes);
                }
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, "{\"error\":\"" + e.getMessage() + "\"}");
            }
        }
    }

    // Static File Server Handler
    static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if (path.equals("/")) {
                path = "/index.html";
            }

            File file = new File("web" + path);
            if (!file.exists() || file.isDirectory()) {
                sendJsonResponse(exchange, 404, "{\"error\":\"File not found\"}");
                return;
            }

            String contentType = "text/html";
            if (path.endsWith(".css")) contentType = "text/css";
            else if (path.endsWith(".js")) contentType = "application/javascript";
            else if (path.endsWith(".png")) contentType = "image/png";
            else if (path.endsWith(".svg")) contentType = "image/svg+xml";

            byte[] bytes = Files.readAllBytes(file.toPath());
            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }
    }

    private static String escapeJson(String str) {
        if (str == null) return "";
        return str.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
