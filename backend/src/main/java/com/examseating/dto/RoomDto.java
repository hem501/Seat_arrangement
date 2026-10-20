package com.examseating.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class RoomDto {

    private String roomName;
    private int rows = 10;
    private int cols = 3;
    private int capacity = 30;

    public RoomDto() {}

    public RoomDto(String roomName, int capacity) {
        this.roomName = roomName;
        this.capacity = capacity;
        this.rows = 10;
        this.cols = Math.max(1, (int) Math.ceil((double) capacity / 10));
    }

    public RoomDto(String roomName, int rows, int cols, int capacity) {
        this.roomName = roomName;
        this.rows = rows > 0 ? rows : 10;
        this.cols = cols > 0 ? cols : Math.max(1, (int) Math.ceil((double) capacity / this.rows));
        this.capacity = capacity > 0 ? capacity : this.rows * this.cols;
    }

    public String getRoomName() {
        return roomName;
    }

    public void setRoomName(String roomName) {
        this.roomName = roomName;
    }

    public int getRows() {
        return rows;
    }

    public void setRows(int rows) {
        this.rows = rows;
    }

    public int getCols() {
        return cols;
    }

    public void setCols(int cols) {
        this.cols = cols;
    }

    public int getCapacity() {
        return capacity;
    }

    public void setCapacity(int capacity) {
        this.capacity = capacity;
    }
}
