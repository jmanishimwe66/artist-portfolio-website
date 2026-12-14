package com.example.demo.slot;

import com.example.demo.slot.dto.SlotRequest;
import com.example.demo.slot.dto.SlotResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/slots")
public class SlotController {

    private final SlotService slotService;

    public SlotController(SlotService slotService) {
        this.slotService = slotService;
    }

    @GetMapping
    public List<SlotResponse> listSlots(
            @RequestParam(required = false) Boolean availableOnly,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return slotService.listSlots(availableOnly, from, to);
    }

    @GetMapping("/{id}")
    public SlotResponse getSlot(@PathVariable UUID id) {
        return slotService.getSlot(id);
    }

    @PostMapping
    public ResponseEntity<SlotResponse> createSlot(@Valid @RequestBody SlotRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(slotService.createSlot(request));
    }

    @PutMapping("/{id}")
    public SlotResponse updateSlot(@PathVariable UUID id, @Valid @RequestBody SlotRequest request) {
        return slotService.updateSlot(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSlot(@PathVariable UUID id) {
        slotService.deleteSlot(id);
        return ResponseEntity.noContent().build();
    }
}
