package com.examseating.dto;

import com.examseating.model.SeatAllocation;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.ArrayList;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class RoomGridDto {

    private String roomName;
    private int rows;
    private int cols;
    private int capacity;
    private int occupiedBenches;
    private List<List<SeatAllocation>> grid = new ArrayList<>();

    public RoomGridDto() {}

    public RoomGridDto(String roomName, int rows, int cols, int capacity, int occupiedBenches, List<List<SeatAllocation>> grid) {
        this.roomName = roomName;
        this.rows = rows;
        this.cols = cols;
        this.capacity = capacity;
        this.occupiedBenches = occupiedBenches;
        this.grid = grid;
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

    public int getOccupiedBenches() {
        return occupiedBenches;
    }

    public void setOccupiedBenches(int occupiedBenches) {
        this.occupiedBenches = occupiedBenches;
    }

    public List<List<SeatAllocation>> getGrid() {
        return grid;
    }

    public void setGrid(List<List<SeatAllocation>> grid) {
        this.grid = grid;
    }
}
