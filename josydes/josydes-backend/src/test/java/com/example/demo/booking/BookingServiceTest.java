package com.example.demo.booking;

import com.example.demo.booking.dto.BookingRequest;
import com.example.demo.booking.dto.BookingResponse;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.common.exception.SlotUnavailableException;
import com.example.demo.communication.NotificationOutcome;
import com.example.demo.communication.NotificationService;
import com.example.demo.session.SessionRepository;
import com.example.demo.session.WellnessSession;
import com.example.demo.slot.Slot;
import com.example.demo.slot.SlotRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private SlotRepository slotRepository;

    @Mock
    private SessionRepository sessionRepository;

    @Mock
    private NotificationService notificationService;

    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        bookingService = new BookingService(bookingRepository, slotRepository, sessionRepository, notificationService);
    }

    @Test
    void createBooking_succeedsWhenSlotIsAvailable() {
        UUID slotId = UUID.randomUUID();
        UUID sessionId = UUID.randomUUID();

        Slot slot = new Slot();
        slot.setId(slotId);
        slot.setBeginTime(Instant.parse("2026-12-10T09:00:00Z"));
        slot.setEndTime(Instant.parse("2026-12-10T10:00:00Z"));

        WellnessSession session = new WellnessSession();
        session.setId(sessionId);
        session.setSessionType("Deep Tissue Massage");

        when(slotRepository.findByIdForUpdate(slotId)).thenReturn(Optional.of(slot));
        when(bookingRepository.existsBySlotId(slotId)).thenReturn(false);
        when(sessionRepository.findById(sessionId)).thenReturn(Optional.of(session));
        when(notificationService.notifyBooking(any(Booking.class), any()))
                .thenReturn(new NotificationOutcome("skipped", "not_requested", null));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking saved = inv.getArgument(0);
            saved.setId(UUID.randomUUID());
            saved.setCreatedAt(Instant.now());
            return saved;
        });

        BookingRequest request = new BookingRequest(
                "Jane Doe",
                null,
                "jane@example.com",
                null,
                "+250788000000",
                "First visit",
                null,
                "online",
                "email",
                slotId,
                sessionId
        );

        BookingResponse response = bookingService.createBooking(request);

        assertThat(response.id()).isNotNull();
        assertThat(response.customerName()).isEqualTo("Jane Doe");
        assertThat(response.slotId()).isEqualTo(slotId);
        assertThat(response.sessionId()).isEqualTo(sessionId);
        assertThat(response.sessionType()).isEqualTo("Deep Tissue Massage");
    }

    @Test
    void createBooking_throwsConflictWhenSlotAlreadyBooked() {
        UUID slotId = UUID.randomUUID();
        UUID sessionId = UUID.randomUUID();

        Slot slot = new Slot();
        slot.setId(slotId);

        when(slotRepository.findByIdForUpdate(slotId)).thenReturn(Optional.of(slot));
        when(bookingRepository.existsBySlotId(slotId)).thenReturn(true);

        BookingRequest request = new BookingRequest(
                "Jane Doe", null, "jane@example.com", null, null, null, null, "online", "email", slotId, sessionId
        );

        assertThatThrownBy(() -> bookingService.createBooking(request))
                .isInstanceOf(SlotUnavailableException.class);
    }

    @Test
    void createBooking_throwsNotFoundWhenSlotMissing() {
        UUID slotId = UUID.randomUUID();
        when(slotRepository.findByIdForUpdate(slotId)).thenReturn(Optional.empty());

        BookingRequest request = new BookingRequest(
                "Jane Doe", null, "jane@example.com", null, null, null, null, "online", "email", slotId, UUID.randomUUID()
        );

        assertThatThrownBy(() -> bookingService.createBooking(request))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void cancelBooking_deletesExistingBooking() {
        UUID bookingId = UUID.randomUUID();
        when(bookingRepository.existsById(bookingId)).thenReturn(true);

        bookingService.cancelBooking(bookingId);

        verify(bookingRepository).deleteById(bookingId);
    }
}
