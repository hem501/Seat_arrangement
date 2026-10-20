package com.examseating.dto;

import com.examseating.model.SeatAllocation;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class SeatingResponse {

    private String examType;
    private String summary;
    private int totalEligibleStudents;
    private int totalAllocatedStudents;
    private int totalAllocatedBenches;
    private int totalCapacityBenches;
    private int unseatedStudents;

    private Map<String, List<SeatAllocation>> allocations = new LinkedHashMap<>();
    private Map<String, RoomGridDto> roomGrids = new LinkedHashMap<>();
    private Map<String, Object> spaceSaver;
    private Map<String, Object> stats = new LinkedHashMap<>();

    public SeatingResponse() {}

    public String getExamType() {
        return examType;
    }

    public void setExamType(String examType) {
        this.examType = examType;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public int getTotalEligibleStudents() {
        return totalEligibleStudents;
    }

    public void setTotalEligibleStudents(int totalEligibleStudents) {
        this.totalEligibleStudents = totalEligibleStudents;
    }

    public int getTotalAllocatedStudents() {
        return totalAllocatedStudents;
    }

    public void setTotalAllocatedStudents(int totalAllocatedStudents) {
        this.totalAllocatedStudents = totalAllocatedStudents;
    }

    public int getTotalAllocatedBenches() {
        return totalAllocatedBenches;
    }

    public void setTotalAllocatedBenches(int totalAllocatedBenches) {
        this.totalAllocatedBenches = totalAllocatedBenches;
    }

    public int getTotalCapacityBenches() {
        return totalCapacityBenches;
    }

    public void setTotalCapacityBenches(int totalCapacityBenches) {
        this.totalCapacityBenches = totalCapacityBenches;
    }

    public int getUnseatedStudents() {
        return unseatedStudents;
    }

    public void setUnseatedStudents(int unseatedStudents) {
        this.unseatedStudents = unseatedStudents;
    }

    public Map<String, List<SeatAllocation>> getAllocations() {
        return allocations;
    }

    public void setAllocations(Map<String, List<SeatAllocation>> allocations) {
        this.allocations = allocations;
    }

    public Map<String, RoomGridDto> getRoomGrids() {
        return roomGrids;
    }

    public void setRoomGrids(Map<String, RoomGridDto> roomGrids) {
        this.roomGrids = roomGrids;
    }

    public Map<String, Object> getSpaceSaver() {
        return spaceSaver;
    }

    public void setSpaceSaver(Map<String, Object> spaceSaver) {
        this.spaceSaver = spaceSaver;
    }

    public Map<String, Object> getStats() {
        return stats;
    }

    public void setStats(Map<String, Object> stats) {
        this.stats = stats;
    }
}
