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
