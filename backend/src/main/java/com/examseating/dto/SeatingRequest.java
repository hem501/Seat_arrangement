package com.examseating.dto;

import java.util.ArrayList;
import java.util.List;

public class SeatingRequest {

    private String examType = "Exam";
    private List<ExamGroupDto> groups = new ArrayList<>();
    private List<RoomDto> rooms = new ArrayList<>();
    private boolean autoFillOtherBranch = true;
    private String fillerBranch = "AUTO";

    public SeatingRequest() {}

    public String getExamType() {
        return examType;
    }

    public void setExamType(String examType) {
        this.examType = examType;
    }

    public List<ExamGroupDto> getGroups() {
        return groups;
    }

    public void setGroups(List<ExamGroupDto> groups) {
        this.groups = groups != null ? groups : new ArrayList<>();
    }

    public List<RoomDto> getRooms() {
        return rooms;
    }

    public void setRooms(List<RoomDto> rooms) {
        this.rooms = rooms != null ? rooms : new ArrayList<>();
    }

    public boolean isAutoFillOtherBranch() {
        return autoFillOtherBranch;
    }

    public void setAutoFillOtherBranch(boolean autoFillOtherBranch) {
        this.autoFillOtherBranch = autoFillOtherBranch;
    }

    public String getFillerBranch() {
        return fillerBranch;
    }

    public void setFillerBranch(String fillerBranch) {
        this.fillerBranch = fillerBranch;
    }
}
