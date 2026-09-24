package com.aetherface.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * High-performance, thread-safe Token Bucket Rate Limiter Filter.
 * Defends against brute-force credential attacks on /api/auth/* and
 * DoS/resource exhaustion on /api/recognize vector search.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class RateLimitingFilter extends OncePerRequestFilter {

    private final int authLimitPerMinute;
    private final int recognizeLimitPerMinute;
    private final int generalLimitPerMinute;

    // Concurrent IP bucket store
    private final ConcurrentHashMap<String, TokenBucket> buckets = new ConcurrentHashMap<>();

    public RateLimitingFilter(
            @Value("${app.security.rate-limit.auth-per-minute:10}") int authLimitPerMinute,
            @Value("${app.security.rate-limit.recognize-per-minute:30}") int recognizeLimitPerMinute,
            @Value("${app.security.rate-limit.api-per-minute:120}") int generalLimitPerMinute) {
        this.authLimitPerMinute = authLimitPerMinute;
        this.recognizeLimitPerMinute = recognizeLimitPerMinute;
        this.generalLimitPerMinute = generalLimitPerMinute;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        // Skip non-API routes (e.g., websockets or static assets)
        String path = request.getRequestURI();
        if (!path.startsWith("/api/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String clientIp = getClientIp(request);
        int limit = resolveLimit(path);
        String bucketKey = clientIp + ":" + getRouteCategory(path);

        TokenBucket bucket = buckets.computeIfAbsent(bucketKey, k -> new TokenBucket(limit, 60_000));

        if (!bucket.tryConsume()) {
            response.setStatus(429); // 429 Too Many Requests
            response.setHeader("Retry-After", "60");
            response.setHeader("X-RateLimit-Limit", String.valueOf(limit));
            response.setHeader("X-RateLimit-Remaining", "0");
            response.setContentType("application/json");
            response.getWriter().write(String.format(
                    "{\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded for endpoint. Limit: %d requests per minute. Try again in 60 seconds.\"}",
                    limit
            ));
            return;
        }

        response.setHeader("X-RateLimit-Limit", String.valueOf(limit));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(bucket.getAvailableTokens()));

        filterChain.doFilter(request, response);
    }

    private int resolveLimit(String path) {
        if (path.startsWith("/api/auth/")) {
            return authLimitPerMinute;
        } else if (path.startsWith("/api/recognize")) {
            return recognizeLimitPerMinute;
        }
        return generalLimitPerMinute;
    }

    private String getRouteCategory(String path) {
        if (path.startsWith("/api/auth/")) return "AUTH";
        if (path.startsWith("/api/recognize")) return "RECOGNIZE";
        return "GENERAL";
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.trim().isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.trim().isEmpty()) {
            return realIp.trim();
        }
        return request.getRemoteAddr();
    }

    /**
     * Lock-free Token Bucket algorithm.
     */
    private static class TokenBucket {
        private final long capacity;
        private final long refillIntervalMs;
        private final AtomicLong tokens;
        private final AtomicLong lastRefillTime;

        public TokenBucket(long capacity, long refillIntervalMs) {
            this.capacity = capacity;
            this.refillIntervalMs = refillIntervalMs;
            this.tokens = new AtomicLong(capacity);
            this.lastRefillTime = new AtomicLong(System.currentTimeMillis());
        }

        public synchronized boolean tryConsume() {
            refill();
            long currentTokens = tokens.get();
            if (currentTokens > 0) {
                tokens.decrementAndGet();
                return true;
            }
            return false;
        }

        public long getAvailableTokens() {
            refill();
            return Math.max(0, tokens.get());
        }

        private void refill() {
            long now = System.currentTimeMillis();
            long last = lastRefillTime.get();
            long elapsed = now - last;
            if (elapsed >= refillIntervalMs) {
                tokens.set(capacity);
                lastRefillTime.set(now);
            }
        }
    }
}
