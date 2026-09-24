package com.aetherface.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class WebSocketNotificationService {

    private static final Logger log = LoggerFactory.getLogger(WebSocketNotificationService.class);
    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketNotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void broadcastAttendanceEvent(Object payload) {
        try {
            messagingTemplate.convertAndSend("/topic/attendance", payload);
            log.debug("Successfully broadcasted attendance event to /topic/attendance");
        } catch (Exception e) {
            log.error("Failed to broadcast WebSocket event to /topic/attendance: {}", e.getMessage(), e);
        }
    }
}
