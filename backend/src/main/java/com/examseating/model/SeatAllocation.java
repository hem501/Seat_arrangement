package com.examseating.model;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class SeatAllocation {

    private int benchNo;
    private Integer row;
    private Integer col;

    private Student student1;
    private Student student2;

    private String rollNo1 = "-";
    private String dept1 = "";
    private String name1 = "";
    private String div1 = "";
    private String subject1 = "";
    private boolean isFiller1 = false;

    private String rollNo2 = "-";
    private String dept2 = "";
    private String name2 = "";
    private String div2 = "";
    private String subject2 = "";
    private boolean isFiller2 = false;

    public SeatAllocation() {}

    public SeatAllocation(int benchNo, Student student1, Student student2) {
        this(benchNo, student1, student2, null, null);
    }

    public SeatAllocation(int benchNo, Student student1, Student student2, Integer row, Integer col) {
        this.benchNo = benchNo;
        this.student1 = student1;
        this.student2 = student2;
        this.row = row;
        this.col = col;

        if (student1 != null) {
            this.rollNo1 = student1.getRollNo() != null ? student1.getRollNo() : "-";
            this.name1 = student1.getName() != null ? student1.getName() : "";
            this.dept1 = student1.getDepartment() != null ? student1.getDepartment() : "";
            this.div1 = student1.getDivision() != null ? student1.getDivision() : "";
            this.subject1 = student1.getSubject() != null ? student1.getSubject() : "";
            this.isFiller1 = Boolean.TRUE.equals(student1.getIsFiller());
        }

        if (student2 != null) {
            this.rollNo2 = student2.getRollNo() != null ? student2.getRollNo() : "-";
            this.name2 = student2.getName() != null ? student2.getName() : "";
            this.dept2 = student2.getDepartment() != null ? student2.getDepartment() : "";
            this.div2 = student2.getDivision() != null ? student2.getDivision() : "";
            this.subject2 = student2.getSubject() != null ? student2.getSubject() : "";
            this.isFiller2 = Boolean.TRUE.equals(student2.getIsFiller());
        }
    }

    public int getBenchNo() {
        return benchNo;
    }

    public void setBenchNo(int benchNo) {
        this.benchNo = benchNo;
    }

    public Integer getRow() {
        return row;
    }

    public void setRow(Integer row) {
        this.row = row;
    }

    public Integer getCol() {
        return col;
    }

    public void setCol(Integer col) {
        this.col = col;
    }

    public Student getStudent1() {
        return student1;
    }

    public void setStudent1(Student student1) {
        this.student1 = student1;
    }

    public Student getStudent2() {
        return student2;
    }

    public void setStudent2(Student student2) {
        this.student2 = student2;
    }

    public String getRollNo1() {
        return rollNo1;
    }

    public void setRollNo1(String rollNo1) {
        this.rollNo1 = rollNo1;
    }

    public String getDept1() {
        return dept1;
    }

    public void setDept1(String dept1) {
        this.dept1 = dept1;
    }

    public String getName1() {
        return name1;
    }

    public void setName1(String name1) {
        this.name1 = name1;
    }

    public String getDiv1() {
        return div1;
    }

    public void setDiv1(String div1) {
        this.div1 = div1;
    }

    public String getSubject1() {
        return subject1;
    }

    public void setSubject1(String subject1) {
        this.subject1 = subject1;
    }

    public boolean isFiller1() {
        return isFiller1;
    }

    public void setFiller1(boolean filler1) {
        isFiller1 = filler1;
    }

    public String getRollNo2() {
        return rollNo2;
    }

    public void setRollNo2(String rollNo2) {
        this.rollNo2 = rollNo2;
    }

    public String getDept2() {
        return dept2;
    }

    public void setDept2(String dept2) {
        this.dept2 = dept2;
    }

    public String getName2() {
        return name2;
    }

    public void setName2(String name2) {
        this.name2 = name2;
    }

    public String getDiv2() {
        return div2;
    }

    public void setDiv2(String div2) {
        this.div2 = div2;
    }

    public String getSubject2() {
        return subject2;
    }

    public void setSubject2(String subject2) {
        this.subject2 = subject2;
    }

    public boolean isFiller2() {
        return isFiller2;
    }

    public void setFiller2(boolean filler2) {
        isFiller2 = filler2;
    }

    public String toJson() {
        return String.format(
            "{\"benchNo\":%d,\"row\":%s,\"col\":%s,\"rollNo1\":\"%s\",\"name1\":\"%s\",\"dept1\":\"%s\",\"div1\":\"%s\",\"subject1\":\"%s\",\"rollNo2\":\"%s\",\"name2\":\"%s\",\"dept2\":\"%s\",\"div2\":\"%s\",\"subject2\":\"%s\"}",
            benchNo,
            row != null ? row : "null",
            col != null ? col : "null",
            rollNo1, name1, dept1, div1, subject1,
            rollNo2, name2, dept2, div2, subject2
        );
    }
}
