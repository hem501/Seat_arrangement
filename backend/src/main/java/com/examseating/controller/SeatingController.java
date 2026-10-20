package com.examseating.controller;

import com.examseating.dto.ExamGroupDto;
import com.examseating.dto.RoomDto;
import com.examseating.dto.SeatingRequest;
import com.examseating.dto.SeatingResponse;
import com.examseating.model.SeatAllocation;
import com.examseating.service.SeatingEngineService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class SeatingController {

    private final SeatingEngineService seatingEngineService;
    private final ObjectMapper objectMapper;

    public SeatingController(SeatingEngineService seatingEngineService, ObjectMapper objectMapper) {
        this.seatingEngineService = seatingEngineService;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/api/seating/generate")
    public ResponseEntity<?> generateSeatingPlan(@RequestBody SeatingRequest request) {
        try {
            SeatingResponse response = seatingEngineService.generateSeating(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping(value = "/generate", consumes = {"text/plain", "application/json", "*/*"})
    public ResponseEntity<?> legacyGenerate(@RequestBody String rawBody) {
        try {
            SeatingRequest request = new SeatingRequest();

            if (rawBody.trim().startsWith("{")) {
                // Parse as JSON
                request = objectMapper.readValue(rawBody, SeatingRequest.class);
            } else {
                // Parse legacy ===META, ===GROUPS, ===ROOMS text format
                String[] sections = rawBody.split("===");
                for (String section : sections) {
                    String[] lines = section.trim().split("\\r?\\n");
                    if (lines.length == 0) continue;

                    String sectionName = lines[0].trim().toUpperCase();
                    if ("META".equals(sectionName) && lines.length > 1) {
                        request.setExamType(lines[1].trim());
                    } else if ("GROUPS".equals(sectionName)) {
                        for (int i = 1; i < lines.length; i++) {
                            String[] parts = lines[i].trim().split("\\|");
                            if (parts.length >= 3) {
                                request.getGroups().add(new ExamGroupDto(parts[0].trim(), parts[1].trim(), parts[2].trim()));
                            }
                        }
                    } else if ("ROOMS".equals(sectionName)) {
                        for (int i = 1; i < lines.length; i++) {
                            String[] parts = lines[i].trim().split("\\|");
                            if (parts.length >= 2) {
                                request.getRooms().add(new RoomDto(parts[0].trim(), Integer.parseInt(parts[1].trim())));
                            }
                        }
                    }
                }
            }

            SeatingResponse response = seatingEngineService.generateSeating(request);
            // Return room allocations map matching legacy Server.java output
            return ResponseEntity.ok(response.getAllocations());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }
}
