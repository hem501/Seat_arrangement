package com.examseating.dto;

public class DepartmentCountDto {

    private String department;
    private String division;
    private long count;

    public DepartmentCountDto() {}

    public DepartmentCountDto(String department, String division, long count) {
        this.department = department;
        this.division = division;
        this.count = count;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getDivision() {
        return division;
    }

    public void setDivision(String division) {
        this.division = division;
    }

    public long getCount() {
        return count;
    }

    public void setCount(long count) {
        this.count = count;
    }
}
