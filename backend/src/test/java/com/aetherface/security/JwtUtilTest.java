package com.aetherface.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String VALID_SECRET = "super_secure_enterprise_test_jwt_secret_key_at_least_32_bytes";
    private static final long EXPIRATION_MS = 3600000; // 1 hour

    @Test
    @DisplayName("Should generate and validate token successfully with valid 256-bit secret")
    void testValidTokenGeneration() {
        JwtUtil jwtUtil = new JwtUtil(VALID_SECRET, EXPIRATION_MS);
        String token = jwtUtil.generateToken("parth_admin", "ADMIN");

        assertNotNull(token);
        assertTrue(jwtUtil.validateToken(token));
        assertEquals("parth_admin", jwtUtil.extractUsername(token));
        assertEquals("ADMIN", jwtUtil.extractRole(token));
    }

    @Test
    @DisplayName("Should throw IllegalArgumentException if secret is less than 32 bytes (Fix for Issue 3.3)")
    void testShortSecretRejection() {
        String shortSecret = "too_short_secret"; // 16 bytes

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> new JwtUtil(shortSecret, EXPIRATION_MS)
        );

        assertTrue(ex.getMessage().contains("must be at least 256 bits"));
    }

    @Test
    @DisplayName("Should reject invalid or tampered tokens")
    void testTamperedTokenRejection() {
        JwtUtil jwtUtil = new JwtUtil(VALID_SECRET, EXPIRATION_MS);
        String token = jwtUtil.generateToken("student01", "STUDENT");

        // Tamper with the token
        String tamperedToken = token + "xyz";
        assertFalse(jwtUtil.validateToken(tamperedToken));
    }
}
