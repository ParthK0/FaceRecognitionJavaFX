package com.aetherface.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;

@Service
public class BiometricSecurityService {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_TAG_LENGTH = 128;
    private static final int GCM_IV_LENGTH = 12;

    private final SecretKey masterKey;

    public BiometricSecurityService(@Value("${app.biometric.master-key}") String masterKeySeed) {
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] keyBytes = sha.digest(masterKeySeed.getBytes(StandardCharsets.UTF_8));
            this.masterKey = new SecretKeySpec(keyBytes, "AES");
        } catch (Exception e) {
            throw new SecurityException("Failed to derive biometric encryption master key", e);
        }
    }

    /**
     * Validates that the vector string representation matches pgvector format and dimension constraints.
     */
    public void validateVectorIntegrity(String vectorStr, int expectedDim) {
        if (vectorStr == null || vectorStr.trim().isEmpty()) {
            throw new IllegalArgumentException("Biometric vector payload cannot be empty");
        }
        String trimmed = vectorStr.trim();
        if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) {
            throw new IllegalArgumentException("Invalid vector format: Must be bracket-enclosed comma-separated float array e.g. [0.1, 0.2, ...]");
        }
        String inner = trimmed.substring(1, trimmed.length() - 1).trim();
        if (inner.isEmpty()) {
            throw new IllegalArgumentException("Vector dimension array cannot be empty");
        }
        String[] elements = inner.split(",");
        if (elements.length != expectedDim) {
            throw new IllegalArgumentException("Invalid vector dimensionality: Expected " + expectedDim + " dimensions, but received " + elements.length);
        }
        for (String el : elements) {
            try {
                float val = Float.parseFloat(el.trim());
                if (!Float.isFinite(val)) {
                    throw new IllegalArgumentException("Biometric vector contains non-finite float value");
                }
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("Invalid numerical element in biometric vector: " + el.trim());
            }
        }
    }

    /**
     * Encrypts a raw vector string representation with AES-256-GCM.
     */
    public byte[] encryptVectorString(String vectorStr) {
        if (vectorStr == null) return null;
        return encryptVector(vectorStr.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Encrypts raw vector bytes with AES-256-GCM.
     * Enforces strict fail-closed security (never returns plaintext on failure).
     */
    public byte[] encryptVector(byte[] plainVector) {
        if (plainVector == null) return null;
        try {
            byte[] iv = new byte[GCM_IV_LENGTH];
            new SecureRandom().nextBytes(iv);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.ENCRYPT_MODE, masterKey, spec);

            byte[] cipherText = cipher.doFinal(plainVector);

            ByteBuffer buffer = ByteBuffer.allocate(iv.length + cipherText.length);
            buffer.put(iv);
            buffer.put(cipherText);
            return buffer.array();
        } catch (Exception e) {
            throw new SecurityException("Biometric encryption failed. Rejecting transaction to protect privacy.", e);
        }
    }

    /**
     * Decrypts AES-256-GCM encrypted vector bytes.
     */
    public byte[] decryptVector(byte[] encryptedVector) {
        if (encryptedVector == null) return null;
        try {
            ByteBuffer buffer = ByteBuffer.wrap(encryptedVector);
            byte[] iv = new byte[GCM_IV_LENGTH];
            buffer.get(iv);

            byte[] cipherText = new byte[buffer.remaining()];
            buffer.get(cipherText);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.DECRYPT_MODE, masterKey, spec);

            return cipher.doFinal(cipherText);
        } catch (Exception e) {
            throw new SecurityException("Failed to decrypt biometric vector: verification failed or tampered data", e);
        }
    }
}
