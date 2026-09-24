package com.aetherface.service;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class WebSocketNotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketNotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void broadcastAttendanceEvent(Map<String, Object> payload) {
        try {
            messagingTemplate.convertAndSend("/topic/attendance", payload);
        } catch (Exception e) {
            System.err.println("Failed to broadcast WebSocket event: " + e.getMessage());
        }
    }
}
