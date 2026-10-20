package com.examseating.controller;

import com.examseating.model.Room;
import com.examseating.repository.RoomRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomRepository roomRepository;

    public RoomController(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @GetMapping
    public ResponseEntity<List<Room>> getRooms() {
        return ResponseEntity.ok(roomRepository.findAllByOrderByRoomNameAsc());
    }

    @PostMapping
    public ResponseEntity<?> saveRoom(@RequestBody Room room) {
        if (room.getRoomName() == null || room.getRoomName().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Room name is required"));
        }

        String name = room.getRoomName().trim();
        int rows = room.getRows() > 0 ? room.getRows() : 10;
        int cols = room.getCols() > 0 ? room.getCols() : 3;
        int cap = room.getCapacity() > 0 ? room.getCapacity() : rows * cols;

        Optional<Room> existing = roomRepository.findByRoomName(name);
        Room toSave;
        if (existing.isPresent()) {
            toSave = existing.get();
            toSave.setRows(rows);
            toSave.setCols(cols);
            toSave.setCapacity(cap);
        } else {
            toSave = new Room(name, rows, cols, cap);
        }

        Room saved = roomRepository.save(toSave);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRoom(@PathVariable String id) {
        if (roomRepository.existsById(id)) {
            roomRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Room deleted"));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Room not found"));
        }
    }
}
