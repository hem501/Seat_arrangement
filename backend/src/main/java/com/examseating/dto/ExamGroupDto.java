package com.examseating.dto;

import com.examseating.model.Student;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.ArrayList;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ExamGroupDto {

    private String department;
    private String division = "A";
    private String subject;
    private boolean isFiller = false;
    private List<Student> students = new ArrayList<>();

    public ExamGroupDto() {}

    public ExamGroupDto(String department, String division, String subject) {
        this.department = department != null ? department.toUpperCase().trim() : null;
        this.division = division != null ? division.toUpperCase().trim() : "A";
        this.subject = subject;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department != null ? department.toUpperCase().trim() : null;
    }

    public String getDivision() {
        return division;
    }

    public void setDivision(String division) {
        this.division = division != null ? division.toUpperCase().trim() : "A";
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public boolean isFiller() {
        return isFiller;
    }

    public void setFiller(boolean filler) {
        isFiller = filler;
    }

    public List<Student> getStudents() {
        return students;
    }

    public void setStudents(List<Student> students) {
        this.students = students != null ? students : new ArrayList<>();
    }
}
