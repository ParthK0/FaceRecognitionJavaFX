package com.aetherface.security;

import com.aetherface.service.BiometricSecurityService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class BiometricSecurityServiceTest {

    private static final String MASTER_KEY = "EnterpriseSecretBiometricSeedKey2026";

    @Test
    @DisplayName("Should successfully encrypt and decrypt vector bytes using AES-256-GCM")
    void testEncryptAndDecrypt() {
        BiometricSecurityService service = new BiometricSecurityService(MASTER_KEY);
        byte[] original = "vector_512_dim_embeddings_payload".getBytes(StandardCharsets.UTF_8);

        byte[] encrypted = service.encryptVector(original);
        assertNotNull(encrypted);
        assertNotEquals(new String(original), new String(encrypted));

        byte[] decrypted = service.decryptVector(encrypted);
        assertArrayEquals(original, decrypted);
    }

    @Test
    @DisplayName("Should fail when decrypting tampered biometric ciphertext")
    void testTamperedCiphertext() {
        BiometricSecurityService service = new BiometricSecurityService(MASTER_KEY);
        byte[] original = "sensitive_biometric_data".getBytes(StandardCharsets.UTF_8);

        byte[] encrypted = service.encryptVector(original);
        // Tamper with the last byte
        encrypted[encrypted.length - 1] ^= 0xFF;

        assertThrows(SecurityException.class, () -> service.decryptVector(encrypted));
    }
}
