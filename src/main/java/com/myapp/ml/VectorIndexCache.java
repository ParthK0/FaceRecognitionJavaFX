package com.myapp.ml;

import com.myapp.dao.FaceEmbeddingDAO;

import java.sql.SQLException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/**
 * Thread-Safe In-Memory Vector Index Cache for Face Embeddings.
 * Eliminates O(N) database queries per camera frame by caching normalized embeddings
 * and facilitating sub-millisecond similarity matching.
 */
public class VectorIndexCache {

    private static VectorIndexCache instance;
    private final ConcurrentHashMap<Integer, List<float[]>> cache = new ConcurrentHashMap<>();
    private final ReentrantReadWriteLock lock = new ReentrantReadWriteLock();
    private final FaceEmbeddingDAO embeddingDAO;
    private boolean initialized = false;

    public VectorIndexCache() {
        this.embeddingDAO = new FaceEmbeddingDAO();
    }

    public static synchronized VectorIndexCache getInstance() {
        if (instance == null) {
            instance = new VectorIndexCache();
        }
        return instance;
    }

    /**
     * Initialize vector index by loading all stored embeddings into memory
     */
    public void initialize() {
        lock.writeLock().lock();
        try {
            cache.clear();
            Map<Integer, List<float[]>> allEmbeddings = embeddingDAO.getAllEmbeddings();
            cache.putAll(allEmbeddings);
            initialized = true;
            System.out.println("✓ VectorIndexCache initialized with " + cache.size() + " unique student embeddings.");
        } catch (SQLException e) {
            System.err.println("✗ Failed to initialize VectorIndexCache: " + e.getMessage());
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * Ensure cache is loaded
     */
    private void ensureInitialized() {
        if (!initialized) {
            initialize();
        }
    }

    /**
     * Refresh cache for a single student after new training data is generated
     */
    public void refreshStudent(int studentId) {
        lock.writeLock().lock();
        try {
            List<float[]> embeddings = embeddingDAO.getStudentEmbeddings(studentId);
            if (embeddings.isEmpty()) {
                cache.remove(studentId);
            } else {
                cache.put(studentId, embeddings);
            }
        } catch (SQLException e) {
            System.err.println("✗ Failed to refresh student " + studentId + " in VectorIndexCache: " + e.getMessage());
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * Match result record
     */
    public static class MatchResult {
        private final int studentId;
        private final double similarity;

        public MatchResult(int studentId, double similarity) {
            this.studentId = studentId;
            this.similarity = similarity;
        }

        public int getStudentId() { return studentId; }
        public double getSimilarity() { return similarity; }
    }

    /**
     * Find best matching student ID using cosine similarity over cached vectors
     */
    public MatchResult findBestMatch(float[] queryEmbedding, double threshold) {
        ensureInitialized();
        lock.readLock().lock();
        try {
            if (queryEmbedding == null || cache.isEmpty()) {
                return new MatchResult(-1, -1.0);
            }

            int bestStudentId = -1;
            double maxSimilarity = -1.0;

            for (Map.Entry<Integer, List<float[]>> entry : cache.entrySet()) {
                int studentId = entry.getKey();
                List<float[]> embeddings = entry.getValue();

                double avgSimilarity = 0.0;
                int validCount = 0;

                for (float[] storedVector : embeddings) {
                    double sim = FaceNetEmbeddingGenerator.calculateSimilarity(queryEmbedding, storedVector);
                    if (sim >= 0) {
                        avgSimilarity += sim;
                        validCount++;
                    }
                }

                if (validCount > 0) {
                    avgSimilarity /= validCount;
                    if (avgSimilarity > maxSimilarity) {
                        maxSimilarity = avgSimilarity;
                        bestStudentId = studentId;
                    }
                }
            }

            if (maxSimilarity >= threshold && bestStudentId != -1) {
                return new MatchResult(bestStudentId, maxSimilarity);
            }

            return new MatchResult(-1, maxSimilarity);
        } finally {
            lock.readLock().unlock();
        }
    }

    public int getCachedStudentCount() {
        return cache.size();
    }
}
