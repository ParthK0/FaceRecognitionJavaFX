package com.myapp.ml;

import com.myapp.dao.FaceEmbeddingDAO;
import com.myapp.dao.RecognitionLogDAO;
import com.myapp.dao.StudentDAO;
import com.myapp.model.Student;
import org.bytedeco.opencv.opencv_core.*;
import org.bytedeco.opencv.opencv_videoio.VideoCapture;
import org.bytedeco.opencv.global.opencv_highgui;
import org.bytedeco.opencv.global.opencv_imgproc;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Deep Learning based face recognizer
 * Uses DNN face detector and FaceNet embeddings for recognition
 */
public class DeepLearningRecognizer {
    private DNNFaceDetector faceDetector;
    private FaceNetEmbeddingGenerator embeddingGenerator;
    private FaceEmbeddingDAO embeddingDAO;
    private StudentDAO studentDAO;
    private RecognitionLogDAO recognitionLogDAO;

    // Threshold for face recognition (cosine similarity)
    // Higher threshold = more strict matching
    private static final double RECOGNITION_THRESHOLD = 0.6;
    
    // Minimum number of embeddings to match against
    private static final int MIN_EMBEDDINGS_FOR_MATCH = 2;

    /**
     * Recognition result class
     */
    public static class RecognitionResult {
        private Integer studentId;
        private String studentName;
        private String admissionNumber;
        private double confidence;
        private boolean recognized;
        private Rect faceBox;

        public RecognitionResult(Integer studentId, String studentName, String admissionNumber, 
                                double confidence, boolean recognized) {
            this(studentId, studentName, admissionNumber, confidence, recognized, null);
        }

        public RecognitionResult(Integer studentId, String studentName, String admissionNumber, 
                                double confidence, boolean recognized, Rect faceBox) {
            this.studentId = studentId;
            this.studentName = studentName;
            this.admissionNumber = admissionNumber;
            this.confidence = confidence;
            this.recognized = recognized;
            this.faceBox = faceBox;
        }

        public Integer getStudentId() { return studentId; }
        public String getStudentName() { return studentName; }
        public String getAdmissionNumber() { return admissionNumber; }
        public double getConfidence() { return confidence; }
        public boolean isRecognized() { return recognized; }
        public Rect getFaceBox() { return faceBox; }

        @Override
        public String toString() {
            if (recognized) {
                return String.format("%s (%s) - Confidence: %.2f%%", 
                                   studentName, admissionNumber, confidence * 100);
            } else {
                return "Unknown - No match found";
            }
        }
    }

    public DNNFaceDetector getFaceDetector() { return faceDetector; }
    public FaceNetEmbeddingGenerator getEmbeddingGenerator() { return embeddingGenerator; }

    public DeepLearningRecognizer() throws Exception {
        this.faceDetector = new DNNFaceDetector();
        this.embeddingGenerator = new FaceNetEmbeddingGenerator();
        this.embeddingDAO = new FaceEmbeddingDAO();
        this.studentDAO = new StudentDAO();
        this.recognitionLogDAO = new RecognitionLogDAO();
        // Warm up vector index cache
        VectorIndexCache.getInstance().initialize();
    }

    /**
     * Recognize all faces in an image (Multi-Subject Batch Processing)
     */
    public List<RecognitionResult> recognizeAllFaces(Mat image) {
        List<RecognitionResult> results = new ArrayList<>();
        if (image == null || image.empty()) {
            return results;
        }

        List<Rect> faces = faceDetector.detectFaces(image);
        for (Rect faceRect : faces) {
            try {
                Mat faceROI = new Mat(image, faceRect);
                LivenessDetector.LivenessResult liveness = LivenessDetector.evaluateLiveness(faceROI);
                
                if (!liveness.isLive()) {
                    faceROI.close();
                    logRecognition(null, 0.0f, RecognitionLogDAO.RecognitionResult.FAILED, liveness.getReason());
                    results.add(new RecognitionResult(null, "Spoof Detected", null, 0.0, false));
                    continue;
                }

                float[] queryEmbedding = embeddingGenerator.generateEmbedding(faceROI);
                faceROI.close();

                if (queryEmbedding != null) {
                    RecognitionResult res = matchEmbedding(queryEmbedding);
                    results.add(res);
                }
            } catch (Exception e) {
                System.err.println("Error processing individual face ROI: " + e.getMessage());
            }
        }
        return results;
    }

    /**
     * Recognize a face from an image with liveness checking
     */
    public RecognitionResult recognize(Mat image) {
        try {
            // Detect face
            Rect faceRect = faceDetector.detectLargestFace(image);
            if (faceRect == null) {
                logRecognition(null, 0.0f, RecognitionLogDAO.RecognitionResult.FAILED, 
                             "No face detected");
                return new RecognitionResult(null, null, null, 0.0, false);
            }

            // Extract face region
            Mat faceROI = new Mat(image, faceRect);

            // Anti-spoofing / liveness check
            LivenessDetector.LivenessResult liveness = LivenessDetector.evaluateLiveness(faceROI);
            if (!liveness.isLive()) {
                faceROI.close();
                logRecognition(null, 0.0f, RecognitionLogDAO.RecognitionResult.FAILED, liveness.getReason());
                System.err.println("⚠️ Anti-Spoof Warning: " + liveness.getReason());
                return new RecognitionResult(null, null, null, 0.0, false);
            }

            // Generate embedding
            float[] queryEmbedding = embeddingGenerator.generateEmbedding(faceROI);
            faceROI.close();

            if (queryEmbedding == null) {
                logRecognition(null, 0.0f, RecognitionLogDAO.RecognitionResult.FAILED, 
                             "Failed to generate embedding");
                return new RecognitionResult(null, null, null, 0.0, false);
            }

            // Match against stored embeddings via in-memory VectorIndexCache
            return matchEmbedding(queryEmbedding, faceRect);

        } catch (Exception e) {
            System.err.println("Error during recognition: " + e.getMessage());
            return new RecognitionResult(null, null, null, 0.0, false);
        }
    }

    /**
     * Match an embedding against cached vector index
     */
    private RecognitionResult matchEmbedding(float[] queryEmbedding, Rect faceBox) throws SQLException {
        VectorIndexCache.MatchResult match = VectorIndexCache.getInstance()
                .findBestMatch(queryEmbedding, RECOGNITION_THRESHOLD);

        if (match.getStudentId() != -1) {
            Student student = studentDAO.getStudentById(match.getStudentId());
            if (student != null && student.isActive()) {
                logRecognition(student.getStudentId(), (float) match.getSimilarity(), 
                             RecognitionLogDAO.RecognitionResult.SUCCESS, 
                             "Successfully recognized via VectorIndexCache");
                
                return new RecognitionResult(
                    student.getStudentId(),
                    student.getFullName(),
                    student.getAdmissionNumber(),
                    match.getSimilarity(),
                    true,
                    faceBox
                );
            }
        }

        // No match found
        logRecognition(null, (float) match.getSimilarity(), 
                     RecognitionLogDAO.RecognitionResult.UNKNOWN, 
                     "Confidence below threshold");
        return new RecognitionResult(null, null, null, match.getSimilarity(), false, faceBox);
    }

    /**
     * Start real-time face recognition from camera
     */
    public void startRealtimeRecognition() {
        System.out.println("\n╔═══════════════════════════════════════════════════════════════╗");
        System.out.println("║     DEEP LEARNING FACE RECOGNITION SYSTEM                     ║");
        System.out.println("╚═══════════════════════════════════════════════════════════════╝\n");
        System.out.println("Starting camera... Press 'q' to quit\n");

        VideoCapture camera = new VideoCapture(0);
        if (!camera.isOpened()) {
            System.err.println("✗ Failed to open camera");
            return;
        }

        Mat frame = new Mat();
        long lastRecognitionTime = 0;
        final long RECOGNITION_COOLDOWN = 3000; // 3 seconds between recognitions

        while (true) {
            camera.read(frame);
            if (frame.empty()) {
                continue;
            }

            long currentTime = System.currentTimeMillis();

            // Detect faces
            List<Rect> faces = faceDetector.detectFaces(frame);

            // Draw rectangles around detected faces
            for (Rect faceRect : faces) {
                // Draw rectangle
                Scalar color = new Scalar(0, 255, 0, 0); // Green
                opencv_imgproc.rectangle(frame, faceRect, color, 2, 0, 0);

                // Perform recognition periodically
                if ((currentTime - lastRecognitionTime) > RECOGNITION_COOLDOWN) {
                    RecognitionResult result = recognize(frame);
                    
                    if (result.isRecognized()) {
                        System.out.println("✓ RECOGNIZED: " + result);
                        color = new Scalar(0, 255, 0, 0); // Green for recognized
                    } else {
                        System.out.println("✗ UNKNOWN PERSON");
                        color = new Scalar(0, 0, 255, 0); // Red for unknown
                    }
                    
                    lastRecognitionTime = currentTime;
                }

                // Add label
                String label = faces.size() + " face(s) detected";
                opencv_imgproc.putText(frame, label, 
                                      new Point(10, 30),
                                      opencv_imgproc.FONT_HERSHEY_SIMPLEX,
                                      0.7, new Scalar(255, 255, 255, 0), 2, 0, false);
            }

            // Display frame
            opencv_highgui.imshow("Face Recognition - Press 'q' to quit", frame);

            // Check for quit key
            if (opencv_highgui.waitKey(30) == 'q') {
                break;
            }
        }

        camera.release();
        opencv_highgui.destroyAllWindows();
        System.out.println("\nCamera released. Goodbye!");
    }

    /**
     * Log recognition attempt to database
     */
    private void logRecognition(Integer studentId, float confidence, 
                                RecognitionLogDAO.RecognitionResult result, String remarks) {
        try {
            recognitionLogDAO.logRecognition(
                studentId, confidence, result, "DNN", "FaceNet", 
                "default_camera", "main_entrance", remarks);
        } catch (SQLException e) {
            System.err.println("Failed to log recognition: " + e.getMessage());
        }
    }

    /**
     * Clean up resources
     */
    public void close() {
        if (faceDetector != null) {
            faceDetector.close();
        }
        if (embeddingGenerator != null) {
            embeddingGenerator.close();
        }
    }

    /**
     * Main method for testing
     */
    public static void main(String[] args) {
        DeepLearningRecognizer recognizer = null;
        try {
            recognizer = new DeepLearningRecognizer();
            recognizer.startRealtimeRecognition();
        } catch (Exception e) {
            System.err.println("Error initializing recognizer: " + e.getMessage());
            e.printStackTrace();
        } finally {
            if (recognizer != null) {
                recognizer.close();
            }
        }
    }
}
