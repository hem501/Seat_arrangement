package com.examseating.controller;

import com.examseating.dto.HealthResponse;
import com.examseating.repository.RoomRepository;
import com.examseating.repository.StudentRepository;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final StudentRepository studentRepository;
    private final RoomRepository roomRepository;
    private final MongoTemplate mongoTemplate;

    public HealthController(StudentRepository studentRepository, RoomRepository roomRepository, MongoTemplate mongoTemplate) {
        this.studentRepository = studentRepository;
        this.roomRepository = roomRepository;
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping("/health")
    public ResponseEntity<HealthResponse> getHealth() {
        boolean connected = false;
        long studentCount = 0;
        long roomCount = 0;
        String dbName = "seating_arrangement";

        try {
            dbName = mongoTemplate.getDb().getName();
            studentCount = studentRepository.count();
            roomCount = roomRepository.count();
            connected = true;
        } catch (Exception e) {
            connected = false;
        }

        return ResponseEntity.ok(new HealthResponse(
            "ok",
            connected,
            dbName,
            studentCount,
            roomCount
        ));
    }
}
