package com.myapp;

import com.myapp.api.APIServer;

/**
 * Main Entry Point for Deep Learning Face Recognition Attendance System.
 * Starts the embedded REST API Server and hosts the modern Web Dashboard on http://localhost:8080.
 */
public class Main {
    public static void main(String[] args) {
        System.out.println("╔═══════════════════════════════════════════════════════════════╗");
        System.out.println("║  AETHERFACE AI - SMART ATTENDANCE PLATFORM INITIALIZING      ║");
        System.out.println("╚═══════════════════════════════════════════════════════════════╝");
        APIServer.startServer();
    }
}
