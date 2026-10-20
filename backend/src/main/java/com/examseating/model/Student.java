package com.examseating.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "students")
@CompoundIndex(name = "dept_div_roll_idx", def = "{'department': 1, 'division': 1, 'rollNo': 1}", unique = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Student {

    @Id
    private String id;

    private String rollNo;
    private String name;
    private String department;
    private String division;

    @Transient
    private String subject;

    @Transient
    private Boolean isFiller;

    public Student() {}

    public Student(String rollNo, String name, String department, String division) {
        this.rollNo = rollNo;
        this.name = name;
        this.department = department != null ? department.toUpperCase().trim() : null;
        this.division = division != null ? division.toUpperCase().trim() : "A";
    }

    public Student(String rollNo, String name, String department, String division, String subject, Boolean isFiller) {
        this(rollNo, name, department, division);
        this.subject = subject;
        this.isFiller = isFiller;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    @JsonProperty("_id")
    public String getUnderscoreId() {
        return id;
    }

    public String getRollNo() {
        return rollNo;
    }

    public void setRollNo(String rollNo) {
        this.rollNo = rollNo;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public Boolean getIsFiller() {
        return isFiller;
    }

    public void setIsFiller(Boolean isFiller) {
        this.isFiller = isFiller;
    }
}
