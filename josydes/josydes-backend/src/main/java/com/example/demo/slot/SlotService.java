package com.example.demo.slot;

import com.example.demo.booking.BookingRepository;
import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.common.exception.SlotUnavailableException;
import com.example.demo.slot.dto.SlotRequest;
import com.example.demo.slot.dto.SlotResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class SlotService {

    private final SlotRepository slotRepository;
    private final BookingRepository bookingRepository;

    public SlotService(SlotRepository slotRepository, BookingRepository bookingRepository) {
        this.slotRepository = slotRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<SlotResponse> listSlots(Boolean availableOnly, Instant from, Instant to) {
        Set<UUID> bookedSlotIds = bookingRepository.findBookedSlotIds();
        boolean filterAvailable = Boolean.TRUE.equals(availableOnly);

        return slotRepository.findAllByOrderByBeginTimeAsc().stream()
                .filter(slot -> from == null || !slot.getBeginTime().isBefore(from))
                .filter(slot -> to == null || !slot.getEndTime().isAfter(to))
                .filter(slot -> !filterAvailable || !bookedSlotIds.contains(slot.getId()))
                .map(slot -> SlotResponse.fromEntity(slot, !bookedSlotIds.contains(slot.getId())))
                .toList();
    }

    public SlotResponse getSlot(UUID id) {
        Slot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found: " + id));
        boolean available = !bookingRepository.existsBySlotId(id);
        return SlotResponse.fromEntity(slot, available);
    }

    @Transactional
    public SlotResponse createSlot(SlotRequest request) {
        validateWindow(request);
        Slot slot = new Slot();
        slot.setBeginTime(request.beginTime());
        slot.setEndTime(request.endTime());
        return SlotResponse.fromEntity(slotRepository.save(slot), true);
    }

    @Transactional
    public SlotResponse updateSlot(UUID id, SlotRequest request) {
        validateWindow(request);
        Slot slot = slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found: " + id));
        slot.setBeginTime(request.beginTime());
        slot.setEndTime(request.endTime());
        boolean available = !bookingRepository.existsBySlotId(id);
        return SlotResponse.fromEntity(slotRepository.save(slot), available);
    }

    @Transactional
    public void deleteSlot(UUID id) {
        if (!slotRepository.existsById(id)) {
            throw new ResourceNotFoundException("Slot not found: " + id);
        }
        if (bookingRepository.existsBySlotId(id)) {
            throw new SlotUnavailableException("Cannot delete a slot that is already booked: " + id);
        }
        slotRepository.deleteById(id);
    }

    private void validateWindow(SlotRequest request) {
        if (!request.endTime().isAfter(request.beginTime())) {
            throw new BusinessValidationException("endTime must be after beginTime.");
        }
    }
}
