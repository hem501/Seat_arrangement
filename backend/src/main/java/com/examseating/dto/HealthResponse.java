package com.examseating.dto;

public class HealthResponse {

    private String status = "ok";
    private boolean mongoConnected = true;
    private String database = "seating_arrangement";
    private long studentCount = 0;
    private long roomCount = 0;

    public HealthResponse() {}

    public HealthResponse(String status, boolean mongoConnected, String database, long studentCount, long roomCount) {
        this.status = status;
        this.mongoConnected = mongoConnected;
        this.database = database;
        this.studentCount = studentCount;
        this.roomCount = roomCount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isMongoConnected() {
        return mongoConnected;
    }

    public void setMongoConnected(boolean mongoConnected) {
        this.mongoConnected = mongoConnected;
    }

    public String getDatabase() {
        return database;
    }

    public void setDatabase(String database) {
        this.database = database;
    }

    public long getStudentCount() {
        return studentCount;
    }

    public void setStudentCount(long studentCount) {
        this.studentCount = studentCount;
    }

    public long getRoomCount() {
        return roomCount;
    }

    public void setRoomCount(long roomCount) {
        this.roomCount = roomCount;
    }
}
