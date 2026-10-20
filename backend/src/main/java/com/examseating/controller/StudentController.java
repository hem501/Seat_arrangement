package com.examseating.controller;

import com.examseating.dto.DepartmentCountDto;
import com.examseating.dto.StudentPageResponse;
import com.examseating.model.Student;
import com.examseating.service.DataSeederService;
import com.examseating.service.StudentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class StudentController {

    private final StudentService studentService;
    private final DataSeederService dataSeederService;

    public StudentController(StudentService studentService, DataSeederService dataSeederService) {
        this.studentService = studentService;
        this.dataSeederService = dataSeederService;
    }

    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentCountDto>> getDepartments() {
        return ResponseEntity.ok(studentService.getDepartmentCounts());
    }

    @GetMapping("/students")
    public ResponseEntity<StudentPageResponse> getStudents(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String division,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "500") int limit) {

        return ResponseEntity.ok(studentService.getStudents(department, division, search, page, limit));
    }

    @PostMapping("/students")
    public ResponseEntity<?> addStudent(@RequestBody Student student) {
        try {
            Student created = studentService.addStudent(student);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<?> updateStudent(@PathVariable String id, @RequestBody Student student) {
        try {
            Optional<Student> updated = studentService.updateStudent(id, student);
            if (updated.isPresent()) {
                return ResponseEntity.ok(updated.get());
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Student not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable String id) {
        boolean deleted = studentService.deleteStudent(id);
        if (deleted) {
            return ResponseEntity.ok(Map.of("message", "Student removed successfully"));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Student not found"));
        }
    }

    @PostMapping("/students/seed")
    public ResponseEntity<Map<String, Object>> seedStudents() {
        try {
            Map<String, Object> result = dataSeederService.seedDatabase();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}
