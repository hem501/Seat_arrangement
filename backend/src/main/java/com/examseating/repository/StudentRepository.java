package com.examseating.repository;

import com.examseating.model.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends MongoRepository<Student, String> {

    Optional<Student> findByDepartmentAndDivisionAndRollNo(String department, String division, String rollNo);

    List<Student> findByDepartmentAndDivisionOrderByRollNoAsc(String department, String division);

    List<Student> findByDepartmentOrderByRollNoAsc(String department);

    Page<Student> findByDepartmentAndDivision(String department, String division, Pageable pageable);

    Page<Student> findByDepartment(String department, Pageable pageable);
}
