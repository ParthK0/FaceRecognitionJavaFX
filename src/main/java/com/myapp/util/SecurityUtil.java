package com.myapp.util;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;

/**
 * Security Utility for Encryption & Biometric Data Privacy (GDPR/CCPA Compliance).
 * Uses AES-256-GCM authenticated encryption for face embedding vectors at rest.
 */
public class SecurityUtil {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_TAG_LENGTH = 128;
    private static final int GCM_IV_LENGTH = 12;

    // Standard application master key derivation seed (fallback if environment variable is not set)
    private static final byte[] FALLBACK_KEY_SEED = "FaceRecognitionEnterpriseKey2026".getBytes();

    private static SecretKey getMasterKey() {
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            String envKey = System.getenv("BIOMETRIC_MASTER_KEY");
            if (envKey == null || envKey.trim().isEmpty()) {
                envKey = System.getProperty("biometric.master.key");
            }

            byte[] keySeed = (envKey != null && !envKey.trim().isEmpty()) 
                    ? envKey.getBytes(java.nio.charset.StandardCharsets.UTF_8) 
                    : FALLBACK_KEY_SEED;

            byte[] key = sha.digest(keySeed);
            return new SecretKeySpec(key, "AES");
        } catch (Exception e) {
            throw new SecurityException("Failed to derive biometric encryption key", e);
        }
    }

    /**
     * Encrypt byte array (e.g. face embedding vector BLOB) using AES-256-GCM.
     * Enforces strict fail-closed policy (never writes plaintext biometric data on failure).
     */
    public static byte[] encryptBiometricData(byte[] plainData) {
        if (plainData == null) return null;
        try {
            byte[] iv = new byte[GCM_IV_LENGTH];
            new SecureRandom().nextBytes(iv);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.ENCRYPT_MODE, getMasterKey(), spec);

            byte[] cipherText = cipher.doFinal(plainData);

            ByteBuffer byteBuffer = ByteBuffer.allocate(iv.length + cipherText.length);
            byteBuffer.put(iv);
            byteBuffer.put(cipherText);
            return byteBuffer.array();
        } catch (Exception e) {
            System.err.println("CRITICAL: Failed to encrypt biometric data: " + e.getMessage());
            // Fail-closed: Never store plaintext biometric vector on encryption failure
            throw new SecurityException("Biometric encryption failed. Rejecting transaction to protect privacy.", e);
        }
    }

    /**
     * Decrypt byte array
     */
    public static byte[] decryptBiometricData(byte[] encryptedData) {
        if (encryptedData == null) return null;
        try {
            ByteBuffer byteBuffer = ByteBuffer.wrap(encryptedData);
            byte[] iv = new byte[GCM_IV_LENGTH];
            byteBuffer.get(iv);

            byte[] cipherText = new byte[byteBuffer.remaining()];
            byteBuffer.get(cipherText);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.DECRYPT_MODE, getMasterKey(), spec);

            return cipher.doFinal(cipherText);
        } catch (Exception e) {
            // Fallback for legacy unencrypted data
            return encryptedData;
        }
    }

    /**
     * Hash string (e.g. password or admission number)
     */
    public static String hashSecure(String text) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(text.getBytes("UTF-8"));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
