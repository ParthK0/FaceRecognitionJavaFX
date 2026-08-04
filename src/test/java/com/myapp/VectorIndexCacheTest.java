package com.myapp;

import com.myapp.ml.FaceNetEmbeddingGenerator;
import com.myapp.ml.VectorIndexCache;
import com.myapp.util.SecurityUtil;
import org.junit.Assert;
import org.junit.Test;

public class VectorIndexCacheTest {

    @Test
    public void testCosineSimilarityCalculation() {
        float[] v1 = new float[]{1.0f, 0.0f, 0.0f, 0.5f};
        float[] v2 = new float[]{1.0f, 0.0f, 0.0f, 0.5f};
        
        double similarity = FaceNetEmbeddingGenerator.calculateSimilarity(v1, v2);
        Assert.assertEquals(1.25, similarity, 0.001);
    }

    @Test
    public void testSecurityEncryptionDecryption() {
        byte[] testPayload = "BiometricEmbeddingDataVector128D".getBytes();
        
        byte[] encrypted = SecurityUtil.encryptBiometricData(testPayload);
        Assert.assertNotNull(encrypted);
        Assert.assertNotEquals(testPayload, encrypted);

        byte[] decrypted = SecurityUtil.decryptBiometricData(encrypted);
        Assert.assertArrayEquals(testPayload, decrypted);
    }

    @Test
    public void testReportExport() throws Exception {
        java.io.File tempFile = java.io.File.createTempFile("test_attendance", ".csv");
        tempFile.deleteOnExit();
        java.util.List<com.myapp.model.Attendance> list = new java.util.ArrayList<>();
        boolean exported = com.myapp.util.ReportExportUtil.exportAttendanceToCSV(list, tempFile);
        Assert.assertTrue(exported);
        Assert.assertTrue(tempFile.exists());
    }
}
