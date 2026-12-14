package com.example.demo.booking;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

public interface BookingRepository extends JpaRepository<Booking, UUID> {

    boolean existsBySlotId(UUID slotId);

    boolean existsBySlotIdAndIdNot(UUID slotId, UUID id);

    @Query("SELECT b.slot.id FROM Booking b")
    Set<UUID> findBookedSlotIds();

    @EntityGraph(attributePaths = {"slot", "session"})
    List<Booking> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"slot", "session"})
    List<Booking> findByStatusOrderByCreatedAtDesc(String status);

    @EntityGraph(attributePaths = {"slot", "session"})
    Optional<Booking> findWithDetailsById(UUID id);
}
