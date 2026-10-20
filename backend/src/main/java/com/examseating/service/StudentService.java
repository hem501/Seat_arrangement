package com.examseating.service;

import com.examseating.dto.DepartmentCountDto;
import com.examseating.dto.StudentPageResponse;
import com.examseating.model.Student;
import com.examseating.repository.StudentRepository;
import org.bson.Document;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final MongoTemplate mongoTemplate;

    public StudentService(StudentRepository studentRepository, MongoTemplate mongoTemplate) {
        this.studentRepository = studentRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public List<DepartmentCountDto> getDepartmentCounts() {
        Aggregation agg = Aggregation.newAggregation(
            Aggregation.group("department", "division").count().as("count"),
            Aggregation.sort(Sort.Direction.ASC, "_id.department", "_id.division")
        );

        AggregationResults<Document> results = mongoTemplate.aggregate(agg, "students", Document.class);
        List<DepartmentCountDto> list = new ArrayList<>();

        for (Document doc : results.getMappedResults()) {
            Document id = (Document) doc.get("_id");
            if (id != null) {
                String dept = id.getString("department");
                String div = id.getString("division");
                Number count = (Number) doc.get("count");
                list.add(new DepartmentCountDto(dept, div != null ? div : "A", count != null ? count.longValue() : 0));
            }
        }

        return list;
    }

    public StudentPageResponse getStudents(String department, String division, String search, int page, int limit) {
        Query query = new Query();

        if (department != null && !department.isBlank()) {
            query.addCriteria(Criteria.where("department").is(department.trim().toUpperCase()));
        }
        if (division != null && !division.isBlank()) {
            query.addCriteria(Criteria.where("division").is(division.trim().toUpperCase()));
        }
        if (search != null && !search.isBlank()) {
            String s = search.trim();
            query.addCriteria(new Criteria().orOperator(
                Criteria.where("name").regex(s, "i"),
                Criteria.where("rollNo").regex(s, "i")
            ));
        }

        long total = mongoTemplate.count(query, Student.class);

        int safePage = Math.max(1, page);
        int safeLimit = Math.max(1, limit);
        query.with(Sort.by(Sort.Direction.ASC, "department", "division", "rollNo"));
        query.skip((long) (safePage - 1) * safeLimit);
        query.limit(safeLimit);

        List<Student> students = mongoTemplate.find(query, Student.class);
        return new StudentPageResponse(students, total);
    }

    public Student addStudent(Student student) {
        if (student.getRollNo() == null || student.getRollNo().isBlank()) {
            throw new IllegalArgumentException("Roll number is required");
        }
        if (student.getName() == null || student.getName().isBlank()) {
            throw new IllegalArgumentException("Student name is required");
        }
        if (student.getDepartment() == null || student.getDepartment().isBlank()) {
            throw new IllegalArgumentException("Department is required");
        }

        String dept = student.getDepartment().trim().toUpperCase();
        String div = (student.getDivision() != null && !student.getDivision().isBlank())
            ? student.getDivision().trim().toUpperCase() : "A";
        String roll = student.getRollNo().trim();

        Optional<Student> existing = studentRepository.findByDepartmentAndDivisionAndRollNo(dept, div, roll);
        if (existing.isPresent()) {
            throw new IllegalStateException("A student with this roll number already exists in this department & division.");
        }

        student.setDepartment(dept);
        student.setDivision(div);
        student.setRollNo(roll);
        student.setName(student.getName().trim());

        return studentRepository.save(student);
    }

    public Optional<Student> updateStudent(String id, Student updated) {
        return studentRepository.findById(id).map(student -> {
            if (updated.getRollNo() != null && !updated.getRollNo().isBlank()) {
                student.setRollNo(updated.getRollNo().trim());
            }
            if (updated.getName() != null && !updated.getName().isBlank()) {
                student.setName(updated.getName().trim());
            }
            if (updated.getDepartment() != null && !updated.getDepartment().isBlank()) {
                student.setDepartment(updated.getDepartment().trim().toUpperCase());
            }
            if (updated.getDivision() != null && !updated.getDivision().isBlank()) {
                student.setDivision(updated.getDivision().trim().toUpperCase());
            }
            return studentRepository.save(student);
        });
    }

    public boolean deleteStudent(String id) {
        if (studentRepository.existsById(id)) {
            studentRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
