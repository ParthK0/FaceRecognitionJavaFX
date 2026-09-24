package com.aetherface.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RateLimitingFilterTest {

    @Test
    @DisplayName("Should allow requests within rate limit and block requests exceeding rate limit with HTTP 429")
    void testRateLimiterEnforcement() throws ServletException, IOException {
        // Limit: 3 requests per minute for auth
        RateLimitingFilter filter = new RateLimitingFilter(3, 10, 20);
        FilterChain filterChain = mock(FilterChain.class);

        // First 3 requests should succeed
        for (int i = 1; i <= 3; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/auth/login");
            req.setRemoteAddr("192.168.1.100");
            MockHttpServletResponse res = new MockHttpServletResponse();

            filter.doFilterInternal(req, res, filterChain);
            assertEquals(200, res.getStatus());
        }

        verify(filterChain, times(3)).doFilter(any(), any());

        // 4th request must be rejected with HTTP 429
        MockHttpServletRequest rejectedReq = new MockHttpServletRequest("POST", "/api/auth/login");
        rejectedReq.setRemoteAddr("192.168.1.100");
        MockHttpServletResponse rejectedRes = new MockHttpServletResponse();

        filter.doFilterInternal(rejectedReq, rejectedRes, filterChain);
        assertEquals(429, rejectedRes.getStatus());
        assertEquals("60", rejectedRes.getHeader("Retry-After"));
        assertTrue(rejectedRes.getContentAsString().contains("Rate limit exceeded"));

        // Chain should NOT have been called a 4th time
        verify(filterChain, times(3)).doFilter(any(), any());
    }

    @Test
    @DisplayName("Should track rate limits independently per IP address")
    void testIndependentIpRateLimits() throws ServletException, IOException {
        RateLimitingFilter filter = new RateLimitingFilter(1, 10, 20);
        FilterChain filterChain = mock(FilterChain.class);

        // Request from IP A
        MockHttpServletRequest reqA = new MockHttpServletRequest("POST", "/api/auth/login");
        reqA.setRemoteAddr("10.0.0.1");
        MockHttpServletResponse resA = new MockHttpServletResponse();
        filter.doFilterInternal(reqA, resA, filterChain);
        assertEquals(200, resA.getStatus());

        // Request from IP B should succeed even if IP A is saturated
        MockHttpServletRequest reqB = new MockHttpServletRequest("POST", "/api/auth/login");
        reqB.setRemoteAddr("10.0.0.2");
        MockHttpServletResponse resB = new MockHttpServletResponse();
        filter.doFilterInternal(reqB, resB, filterChain);
        assertEquals(200, resB.getStatus());
    }
}
