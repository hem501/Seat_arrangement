package com.examseating.repository;

import com.examseating.model.Room;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends MongoRepository<Room, String> {

    Optional<Room> findByRoomName(String roomName);

    List<Room> findAllByOrderByRoomNameAsc();
}
