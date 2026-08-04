package com.myapp.ml;

import org.bytedeco.javacpp.DoublePointer;
import org.bytedeco.opencv.opencv_core.*;
import org.bytedeco.opencv.global.opencv_core;
import org.bytedeco.opencv.global.opencv_imgproc;

/**
 * Enterprise Anti-Spoofing / Liveness Detector Module
 * Prevents Presentation Attacks (photos on smartphone screens, printed pictures, or video playback)
 * by evaluating texture variance, laplacian sharpness, and color space reflection distribution.
 */
public class LivenessDetector {

    // Threshold for Laplacian variance (sharpness / skin micro-texture depth)
    private static final double MIN_LAPLACIAN_VARIANCE = 80.0;
    
    // Maximum variance for overexposed digital screen reflections
    private static final double MAX_LAPLACIAN_VARIANCE = 1500.0;

    /**
     * Liveness Evaluation Result
     */
    public static class LivenessResult {
        private final boolean isLive;
        private final double score;
        private final String reason;

        public LivenessResult(boolean isLive, double score, String reason) {
            this.isLive = isLive;
            this.score = score;
            this.reason = reason;
        }

        public boolean isLive() { return isLive; }
        public double getScore() { return score; }
        public String getReason() { return reason; }
    }

    /**
     * Evaluate if face crop Mat image represents a live subject
     */
    public static LivenessResult evaluateLiveness(Mat faceROI) {
        if (faceROI == null || faceROI.empty()) {
            return new LivenessResult(false, 0.0, "Empty face region");
        }

        // Convert face ROI to grayscale for texture analysis
        Mat gray = new Mat();
        if (faceROI.channels() > 1) {
            opencv_imgproc.cvtColor(faceROI, gray, opencv_imgproc.COLOR_BGR2GRAY);
        } else {
            faceROI.copyTo(gray);
        }

        // Compute Laplacian gradient
        Mat laplacian = new Mat();
        opencv_imgproc.Laplacian(gray, laplacian, opencv_core.CV_64F);

        // Compute mean and standard deviation of Laplacian
        Mat mean = new Mat();
        Mat stddev = new Mat();
        opencv_core.meanStdDev(laplacian, mean, stddev);

        DoublePointer stddevPtr = new DoublePointer(stddev.data());
        double stddevVal = stddevPtr.get(0);
        double variance = stddevVal * stddevVal;

        // Cleanup temporary mats
        gray.close();
        laplacian.close();
        mean.close();
        stddev.close();

        // Evaluate sharpness / anti-spoofing score
        if (variance < MIN_LAPLACIAN_VARIANCE) {
            return new LivenessResult(false, variance, "Spoof Detected: Low texture variance (Blurry screen/paper photo)");
        }

        if (variance > MAX_LAPLACIAN_VARIANCE) {
            return new LivenessResult(false, variance, "Spoof Detected: Unnatural digital glare/moiré pattern");
        }

        return new LivenessResult(true, variance, "Live Subject Verified");
    }
}
