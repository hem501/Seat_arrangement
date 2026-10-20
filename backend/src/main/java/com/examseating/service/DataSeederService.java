package com.examseating.service;

import com.examseating.model.Room;
import com.examseating.model.Student;
import com.examseating.repository.RoomRepository;
import com.examseating.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.ResourcePatternResolver;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class DataSeederService implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeederService.class);

    private final StudentRepository studentRepository;
    private final RoomRepository roomRepository;
    private final ResourcePatternResolver resourcePatternResolver;

    public DataSeederService(StudentRepository studentRepository, RoomRepository roomRepository, ResourcePatternResolver resourcePatternResolver) {
        this.studentRepository = studentRepository;
        this.roomRepository = roomRepository;
        this.resourcePatternResolver = resourcePatternResolver;
    }

    @Override
    public void run(String... args) {
        try {
            long studentCount = studentRepository.count();
            if (studentCount == 0) {
                log.info("Student collection is empty. Initiating automatic data seeding from embedded classpath resources...");
                seedDatabase();
            } else {
                log.info("Database already contains {} students. Ready.", studentCount);
            }

            // Ensure default rooms exist
            seedDefaultRooms();
        } catch (Exception e) {
            log.error("Error during startup database verification / seeding: {}", e.getMessage(), e);
        }
    }

    public Map<String, Object> seedDatabase() {
        log.info("Seeding data from classpath:database/ student text resources...");

        int totalInserted = 0;
        Map<String, Integer> stats = new LinkedHashMap<>();

        try {
            Resource[] resources = resourcePatternResolver.getResources("classpath*:database/students_*.txt");
            if (resources.length == 0) {
                log.warn("No student txt files found on classpath:database/students_*.txt");
                return Map.of("success", false, "error", "No student resource files found", "totalInserted", 0);
            }

            Pattern pattern = Pattern.compile("students_([A-Za-z0-9]+)_([A-Za-z0-9]+)\\.txt");

            for (Resource resource : resources) {
                String filename = resource.getFilename();
                if (filename == null) continue;

                Matcher matcher = pattern.matcher(filename);
                if (!matcher.matches()) continue;

                String department = matcher.group(1).toUpperCase();
                String division = matcher.group(2).toUpperCase();
                String key = department + "-" + division;
                int countForFile = 0;

                try (BufferedReader reader = new BufferedReader(new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        line = line.trim();
                        if (line.isEmpty()) continue;

                        String[] parts = line.split(",");
                        if (parts.length >= 2) {
                            String rollNo = parts[0].trim();
                            String name = parts[1].trim();

                            Optional<Student> existing = studentRepository.findByDepartmentAndDivisionAndRollNo(department, division, rollNo);
                            Student student;
                            if (existing.isPresent()) {
                                student = existing.get();
                                student.setName(name);
                            } else {
                                student = new Student(rollNo, name, department, division);
                            }
                            studentRepository.save(student);
                            countForFile++;
                            totalInserted++;
                        }
                    }
                    stats.put(key, countForFile);
                    log.info("Seeded {} students for {}", countForFile, key);
                } catch (Exception e) {
                    log.error("Failed to parse resource {}: {}", filename, e.getMessage());
                }
            }

            // Seed default rooms
            seedDefaultRooms();

            log.info("Database seeding successfully complete! Total students processed: {}", totalInserted);

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("success", true);
            result.put("message", "Database seeded successfully");
            result.put("totalInserted", totalInserted);
            result.put("stats", stats);
            return result;
        } catch (Exception ex) {
            log.error("Failed to seed database from resources: {}", ex.getMessage(), ex);
            return Map.of("success", false, "error", ex.getMessage(), "totalInserted", 0);
        }
    }

    public void seedDefaultRooms() {
        List<Room> defaultRooms = List.of(
            new Room("Room 101", 10, 3, 30),
            new Room("Room 102", 10, 3, 30),
            new Room("Room 103", 10, 3, 30),
            new Room("Room 201", 10, 3, 30),
            new Room("Room 202", 10, 3, 30)
        );

        for (Room r : defaultRooms) {
            Optional<Room> existing = roomRepository.findByRoomName(r.getRoomName());
            if (existing.isEmpty()) {
                roomRepository.save(r);
            } else {
                Room cur = existing.get();
                cur.setRows(r.getRows());
                cur.setCols(r.getCols());
                cur.setCapacity(r.getCapacity());
                roomRepository.save(cur);
            }
        }
        log.info("Default classrooms (Room 101 - 202) configured with 30 benches each.");
    }
}
