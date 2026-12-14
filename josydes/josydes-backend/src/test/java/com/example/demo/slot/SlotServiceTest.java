package com.example.demo.slot;

import com.example.demo.booking.BookingRepository;
import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.SlotUnavailableException;
import com.example.demo.slot.dto.SlotRequest;
import com.example.demo.slot.dto.SlotResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SlotServiceTest {

    @Mock
    private SlotRepository slotRepository;

    @Mock
    private BookingRepository bookingRepository;

    private SlotService slotService;

    @BeforeEach
    void setUp() {
        slotService = new SlotService(slotRepository, bookingRepository);
    }

    @Test
    void createSlot_rejectsEndBeforeOrEqualBegin() {
        Instant t = Instant.parse("2026-12-10T10:00:00Z");
        SlotRequest request = new SlotRequest(t, t);

        assertThatThrownBy(() -> slotService.createSlot(request))
                .isInstanceOf(BusinessValidationException.class);
    }

    @Test
    void listSlots_filtersAvailableOnly() {
        Slot bookedSlot = new Slot();
        bookedSlot.setId(UUID.randomUUID());
        bookedSlot.setBeginTime(Instant.parse("2026-12-10T09:00:00Z"));
        bookedSlot.setEndTime(Instant.parse("2026-12-10T10:00:00Z"));

        Slot openSlot = new Slot();
        openSlot.setId(UUID.randomUUID());
        openSlot.setBeginTime(Instant.parse("2026-12-10T11:00:00Z"));
        openSlot.setEndTime(Instant.parse("2026-12-10T12:00:00Z"));

        when(slotRepository.findAllByOrderByBeginTimeAsc()).thenReturn(List.of(bookedSlot, openSlot));
        when(bookingRepository.findBookedSlotIds()).thenReturn(Set.of(bookedSlot.getId()));

        List<SlotResponse> available = slotService.listSlots(true, null, null);

        assertThat(available).hasSize(1);
        assertThat(available.getFirst().id()).isEqualTo(openSlot.getId());
        assertThat(available.getFirst().available()).isTrue();
    }

    @Test
    void deleteSlot_rejectsBookedSlot() {
        UUID slotId = UUID.randomUUID();
        when(slotRepository.existsById(slotId)).thenReturn(true);
        when(bookingRepository.existsBySlotId(slotId)).thenReturn(true);

        assertThatThrownBy(() -> slotService.deleteSlot(slotId))
                .isInstanceOf(SlotUnavailableException.class);
    }
}
