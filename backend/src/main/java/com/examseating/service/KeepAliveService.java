package com.examseating.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * Service that prevents Render Free Tier instances from spinning down due to inactivity.
 * Runs every 9 minutes (540,000 ms) and sends an external HTTP request to itself via
 * RENDER_EXTERNAL_URL (which Render automatically provisions).
 */
@Service
public class KeepAliveService {

    private static final Logger log = LoggerFactory.getLogger(KeepAliveService.class);

    // Render automatically provides RENDER_EXTERNAL_URL (e.g. https://exam-seating-backend.onrender.com)
    @Value("${RENDER_EXTERNAL_URL:#{null}}")
    private String renderExternalUrl;

    @Value("${BACKEND_URL:#{null}}")
    private String backendUrl;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    // Runs every 9 minutes (Render sleeps after 15 min of zero inbound HTTP traffic)
    @Scheduled(initialDelay = 120000, fixedRate = 540000)
    public void sendKeepAlivePing() {
        String targetUrl = null;

        if (renderExternalUrl != null && !renderExternalUrl.trim().isEmpty()) {
            targetUrl = renderExternalUrl.trim();
        } else if (backendUrl != null && !backendUrl.trim().isEmpty()) {
            targetUrl = backendUrl.trim();
        }

        if (targetUrl == null) {
            log.debug("KeepAlive: No external URL set (RENDER_EXTERNAL_URL). Running in local mode.");
            return;
        }

        String healthEndpoint = targetUrl.replaceAll("/+$", "") + "/api/health";

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(healthEndpoint))
                    .timeout(Duration.ofSeconds(15))
                    .header("User-Agent", "Render-KeepAlive-Worker/1.0")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            log.info("Render Keep-Alive ping to {} received HTTP {}", healthEndpoint, response.statusCode());
        } catch (Exception e) {
            log.warn("Render Keep-Alive ping to {} notice: {}", healthEndpoint, e.getMessage());
        }
    }
}
