package com.examseating.dto;

import com.examseating.model.Student;

import java.util.List;

public class StudentPageResponse {

    private List<Student> students;
    private long total;

    public StudentPageResponse() {}

    public StudentPageResponse(List<Student> students, long total) {
        this.students = students;
        this.total = total;
    }

    public List<Student> getStudents() {
        return students;
    }

    public void setStudents(List<Student> students) {
        this.students = students;
    }

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }
}
