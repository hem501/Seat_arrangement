package com.examseating.service;

import com.examseating.dto.*;
import com.examseating.model.Room;
import com.examseating.model.SeatAllocation;
import com.examseating.model.Student;
import com.examseating.repository.RoomRepository;
import com.examseating.repository.StudentRepository;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SeatingEngineService {

    private final StudentRepository studentRepository;
    private final RoomRepository roomRepository;
    private final MongoTemplate mongoTemplate;

    public SeatingEngineService(StudentRepository studentRepository, RoomRepository roomRepository, MongoTemplate mongoTemplate) {
        this.studentRepository = studentRepository;
        this.roomRepository = roomRepository;
        this.mongoTemplate = mongoTemplate;
    }

    private int findNextAvailableQueue(List<Queue<Student>> queues, int excludeIndex) {
        for (int i = 0; i < queues.size(); i++) {
            if (i != excludeIndex && queues.get(i) != null && !queues.get(i).isEmpty()) {
                return i;
            }
        }
        return -1;
    }

    public List<SeatAllocation> interleave(List<ExamGroupDto> groups) {
        List<Queue<Student>> queues = new ArrayList<>();

        for (ExamGroupDto g : groups) {
            Queue<Student> q = new LinkedList<>();
            for (Student s : g.getStudents()) {
                Student copy = new Student(
                    s.getRollNo(),
                    s.getName(),
                    s.getDepartment() != null ? s.getDepartment() : g.getDepartment(),
                    s.getDivision() != null ? s.getDivision() : g.getDivision(),
                    g.getSubject() != null ? g.getSubject() : "",
                    g.isFiller()
                );
                copy.setId(s.getId());
                q.add(copy);
            }
            if (!q.isEmpty()) {
                queues.add(q);
            }
        }

        List<SeatAllocation> combined = new ArrayList<>();
        int bench = 1;

        int leftIndex = findNextAvailableQueue(queues, -1);
        int rightIndex = findNextAvailableQueue(queues, leftIndex);

        while (leftIndex != -1 || rightIndex != -1) {
            Student s1 = null;
            Student s2 = null;

            // 1. Process Seat 1 (Left Seat)
            if (leftIndex != -1 && !queues.get(leftIndex).isEmpty()) {
                s1 = queues.get(leftIndex).poll();
                if (queues.get(leftIndex).isEmpty()) {
                    leftIndex = findNextAvailableQueue(queues, rightIndex);
                }
            } else if (leftIndex != -1) {
                leftIndex = findNextAvailableQueue(queues, rightIndex);
                if (leftIndex != -1 && !queues.get(leftIndex).isEmpty()) {
                    s1 = queues.get(leftIndex).poll();
                    if (queues.get(leftIndex).isEmpty()) {
                        leftIndex = findNextAvailableQueue(queues, rightIndex);
                    }
                }
            }

            // 2. Process Seat 2 (Right Seat)
            if (rightIndex != -1 && !queues.get(rightIndex).isEmpty()) {
                s2 = queues.get(rightIndex).poll();
                if (queues.get(rightIndex).isEmpty()) {
                    rightIndex = findNextAvailableQueue(queues, leftIndex);
                }
            } else if (rightIndex != -1) {
                rightIndex = findNextAvailableQueue(queues, leftIndex);
                if (rightIndex != -1 && !queues.get(rightIndex).isEmpty()) {
                    s2 = queues.get(rightIndex).poll();
                    if (queues.get(rightIndex).isEmpty()) {
                        rightIndex = findNextAvailableQueue(queues, leftIndex);
                    }
                }
            }

            if (s1 == null && s2 == null) {
                break;
            }

            combined.add(new SeatAllocation(bench++, s1, s2));
        }

        return combined;
    }

    public static class PartitionResult {
        public Map<String, List<SeatAllocation>> roomMap = new LinkedHashMap<>();
        public Map<String, RoomGridDto> roomGrids = new LinkedHashMap<>();
    }

    public PartitionResult partitionRooms(List<SeatAllocation> seating, List<RoomDto> rooms) {
        PartitionResult result = new PartitionResult();
        int cursor = 0;
        int totalBenches = seating.size();

        for (RoomDto room : rooms) {
            int rows = room.getRows() > 0 ? room.getRows() : 10;
            int cols = room.getCols();
            if (cols <= 0) {
                int cap = room.getCapacity() > 0 ? room.getCapacity() : 30;
                cols = Math.max(1, (int) Math.ceil((double) cap / rows));
            }
            int totalRoomBenches = rows * cols;

            SeatAllocation[][] matrix = new SeatAllocation[rows][cols];
            List<SeatAllocation> roomAlloc = new ArrayList<>();

            // Serpentine snake column allocation
            for (int c = 0; c < cols; c++) {
                if (c % 2 == 0) {
                    // Even column (c = 0, 2, 4...): Top to Bottom (Row 0 -> Row rows-1)
                    for (int r = 0; r < rows; r++) {
                        int benchNumber = roomAlloc.size() + 1;
                        if (cursor < totalBenches) {
                            SeatAllocation orig = seating.get(cursor++);
                            SeatAllocation alloc = new SeatAllocation(
                                benchNumber,
                                orig.getStudent1(),
                                orig.getStudent2(),
                                r + 1,
                                c + 1
                            );
                            matrix[r][c] = alloc;
                            roomAlloc.add(alloc);
                        } else {
                            SeatAllocation emptyAlloc = new SeatAllocation(benchNumber, null, null, r + 1, c + 1);
                            matrix[r][c] = emptyAlloc;
                        }
                    }
                } else {
                    // Odd column (c = 1, 3, 5...): Bottom to Top (Row rows-1 down to Row 0)
                    for (int r = rows - 1; r >= 0; r--) {
                        int benchNumber = roomAlloc.size() + 1;
                        if (cursor < totalBenches) {
                            SeatAllocation orig = seating.get(cursor++);
                            SeatAllocation alloc = new SeatAllocation(
                                benchNumber,
                                orig.getStudent1(),
                                orig.getStudent2(),
                                r + 1,
                                c + 1
                            );
                            matrix[r][c] = alloc;
                            roomAlloc.add(alloc);
                        } else {
                            SeatAllocation emptyAlloc = new SeatAllocation(benchNumber, null, null, r + 1, c + 1);
                            matrix[r][c] = emptyAlloc;
                        }
                    }
                }
            }

            // Convert matrix to List<List<SeatAllocation>>
            List<List<SeatAllocation>> gridRows = new ArrayList<>();
            for (int r = 0; r < rows; r++) {
                List<SeatAllocation> rowList = new ArrayList<>();
                for (int c = 0; c < cols; c++) {
                    rowList.add(matrix[r][c]);
                }
                gridRows.add(rowList);
            }

            int occupiedCount = (int) roomAlloc.stream()
                .filter(b -> b.getStudent1() != null || b.getStudent2() != null)
                .count();

            result.roomMap.put(room.getRoomName(), roomAlloc);
            result.roomGrids.put(room.getRoomName(), new RoomGridDto(
                room.getRoomName(),
                rows,
                cols,
                totalRoomBenches,
                occupiedCount,
                gridRows
            ));
        }

        return result;
    }

    public SeatingResponse generateSeating(SeatingRequest request) {
        if (request.getGroups() == null || request.getGroups().isEmpty()) {
            throw new IllegalArgumentException("At least one group is required.");
        }
        if (request.getRooms() == null || request.getRooms().isEmpty()) {
            throw new IllegalArgumentException("At least one room is required.");
        }

        List<ExamGroupDto> groupsWithStudents = new ArrayList<>();
        List<String> groupSummaries = new ArrayList<>();
        int totalEligibleStudents = 0;

        for (ExamGroupDto g : request.getGroups()) {
            String dept = g.getDepartment() != null ? g.getDepartment().trim().toUpperCase() : "";
            String div = g.getDivision() != null ? g.getDivision().trim().toUpperCase() : "A";
            String sub = g.getSubject() != null ? g.getSubject().trim() : "";

            List<Student> students = studentRepository.findByDepartmentAndDivisionOrderByRollNoAsc(dept, div);

            ExamGroupDto populated = new ExamGroupDto(dept, div, sub);
            populated.setStudents(students);
            populated.setFiller(false);

            groupsWithStudents.add(populated);
            groupSummaries.add((dept + "-" + div + " " + sub).trim());
            totalEligibleStudents += students.size();
        }

        // Space-Saver Optimization: If one branch has fewer students, fill vacant spaces with another branch
        Map<String, Object> spaceSaverInfo = null;
        if (request.isAutoFillOtherBranch() && groupsWithStudents.size() >= 2) {
            int maxCount = 0;
            int sumAll = 0;
            for (ExamGroupDto g : groupsWithStudents) {
                int c = g.getStudents().size();
                sumAll += c;
                if (c > maxCount) maxCount = c;
            }
            int sumOthers = sumAll - maxCount;
            int deficit = maxCount - sumOthers;

            if (deficit > 0) {
                Set<String> currentDepts = new HashSet<>();
                for (ExamGroupDto g : groupsWithStudents) {
                    currentDepts.add(g.getDepartment());
                }

                List<String> allDepts = mongoTemplate.query(Student.class).distinct("department").as(String.class).all();
                List<String> unused = new ArrayList<>();
                for (String d : allDepts) {
                    if (!currentDepts.contains(d)) {
                        unused.add(d);
                    }
                }

                String chosenDept = null;
                if (request.getFillerBranch() != null && !request.getFillerBranch().equalsIgnoreCase("AUTO")) {
                    chosenDept = request.getFillerBranch().toUpperCase().trim();
                }
                if (chosenDept == null || !unused.contains(chosenDept)) {
                    chosenDept = !unused.isEmpty() ? unused.get(0) : (currentDepts.contains("AI") ? "ECS" : "AI");
                }

                if (chosenDept != null) {
                    List<Student> fillerStudents = studentRepository.findByDepartmentAndDivisionOrderByRollNoAsc(chosenDept, "A");
                    if (!fillerStudents.isEmpty()) {
                        String fillerSubject = chosenDept.equals("AI") ? "ML" : chosenDept.equals("ECS") ? "CNS" : "Elective";
                        ExamGroupDto fillerGroup = new ExamGroupDto(chosenDept, "A", fillerSubject);
                        fillerGroup.setStudents(fillerStudents);
                        fillerGroup.setFiller(true);
                        groupsWithStudents.add(fillerGroup);

                        int savedCount = Math.min(deficit, fillerStudents.size());
                        spaceSaverInfo = new LinkedHashMap<>();
                        spaceSaverInfo.put("active", true);
                        spaceSaverInfo.put("fillerDept", chosenDept);
                        spaceSaverInfo.put("seatsSaved", savedCount);
                        spaceSaverInfo.put("message", "Occupied " + savedCount + " empty column spaces with " + chosenDept + "-A students to save hall space!");
                    }
                }
            }
        }

        // Execute Interleaving & Serpentine Partitioning
        List<SeatAllocation> interleavedSeating = interleave(groupsWithStudents);
        PartitionResult partitions = partitionRooms(interleavedSeating, request.getRooms());

        // Calculate analytics
        int totalAllocatedStudents = 0;
        int totalAllocatedBenches = 0;
        int totalCapacityBenches = 0;
        List<Map<String, Object>> roomStats = new ArrayList<>();

        for (RoomDto r : request.getRooms()) {
            List<SeatAllocation> alloc = partitions.roomMap.getOrDefault(r.getRoomName(), Collections.emptyList());
            RoomGridDto grid = partitions.roomGrids.get(r.getRoomName());
            int roomCap = grid != null ? grid.getCapacity() : (r.getCapacity() > 0 ? r.getCapacity() : 30);
            totalCapacityBenches += roomCap;

            int studentsInRoom = 0;
            int occupiedBenches = 0;

            for (SeatAllocation b : alloc) {
                if (b.getStudent1() != null || b.getStudent2() != null) {
                    occupiedBenches++;
                    if (b.getStudent1() != null) studentsInRoom++;
                    if (b.getStudent2() != null) studentsInRoom++;
                }
            }

            totalAllocatedBenches += occupiedBenches;
            totalAllocatedStudents += studentsInRoom;

            Map<String, Object> rs = new LinkedHashMap<>();
            rs.put("roomName", r.getRoomName());
            rs.put("rows", grid != null ? grid.getRows() : 10);
            rs.put("cols", grid != null ? grid.getCols() : 3);
            rs.put("benchCapacity", roomCap);
            rs.put("seatCapacity", roomCap * 2);
            rs.put("occupiedBenches", occupiedBenches);
            rs.put("occupiedSeats", studentsInRoom);
            rs.put("utilizationRate", roomCap > 0 ? (int) Math.round(((double) occupiedBenches / roomCap) * 100) : 0);
            roomStats.add(rs);
        }

        List<Map<String, Object>> groupStats = new ArrayList<>();
        for (ExamGroupDto g : groupsWithStudents) {
            Map<String, Object> gs = new LinkedHashMap<>();
            gs.put("department", g.getDepartment());
            gs.put("division", g.getDivision());
            gs.put("subject", g.getSubject());
            gs.put("studentCount", g.getStudents().size());
            gs.put("isFiller", g.isFiller());
            groupStats.add(gs);
        }

        SeatingResponse response = new SeatingResponse();
        response.setExamType(request.getExamType() != null ? request.getExamType() : "Exam");
        response.setSummary(String.join(" & ", groupSummaries));
        response.setTotalEligibleStudents(totalEligibleStudents);
        response.setTotalAllocatedStudents(totalAllocatedStudents);
        response.setTotalAllocatedBenches(totalAllocatedBenches);
        response.setTotalCapacityBenches(totalCapacityBenches);
        response.setUnseatedStudents(Math.max(0, totalEligibleStudents - totalAllocatedStudents));
        response.setAllocations(partitions.roomMap);
        response.setRoomGrids(partitions.roomGrids);
        response.setSpaceSaver(spaceSaverInfo);

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("groups", groupStats);
        stats.put("rooms", roomStats);
        response.setStats(stats);

        return response;
    }
}
