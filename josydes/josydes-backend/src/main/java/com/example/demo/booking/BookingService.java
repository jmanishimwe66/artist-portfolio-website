package com.example.demo.booking;

import com.example.demo.booking.dto.BookingRequest;
import com.example.demo.booking.dto.BookingResponse;
import com.example.demo.booking.dto.BookingUpdateRequest;
import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.common.exception.SlotUnavailableException;
import com.example.demo.communication.NotificationOutcome;
import com.example.demo.communication.NotificationService;
import com.example.demo.session.SessionRepository;
import com.example.demo.session.WellnessSession;
import com.example.demo.slot.Slot;
import com.example.demo.slot.SlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@Transactional(readOnly = true)
public class BookingService {

    private static final Set<String> STATUSES = Set.of("pending", "confirmed", "completed", "cancelled");
    private static final Set<String> MODES = Set.of("online", "in-person");
    private static final Set<String> CONTACT_METHODS = Set.of("email", "whatsapp", "both");
    private static final Pattern PHONE = Pattern.compile("^\\+?[0-9][0-9\\s\\-()]{6,19}$");

    private final BookingRepository bookingRepository;
    private final SlotRepository slotRepository;
    private final SessionRepository sessionRepository;
    private final NotificationService notificationService;

    public BookingService(
            BookingRepository bookingRepository,
            SlotRepository slotRepository,
            SessionRepository sessionRepository,
            NotificationService notificationService
    ) {
        this.bookingRepository = bookingRepository;
        this.slotRepository = slotRepository;
        this.sessionRepository = sessionRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        String name = request.resolvedName();
        String email = request.resolvedEmail();
        if (name == null || name.isBlank()) {
            throw new BusinessValidationException("Your name is required.");
        }
        if (email == null || !email.matches("^\\S+@\\S+\\.\\S+$")) {
            throw new BusinessValidationException("A valid email address is required.");
        }
        String contactMethod = normalizeContactMethod(request.contactMethod());
        String phone = blankToNull(request.phone());
        if (phone != null && !PHONE.matcher(phone).matches()) {
            throw new BusinessValidationException("Enter a valid phone number, for example +250785435158.");
        }
        if (phone == null && !"email".equals(contactMethod)) {
            throw new BusinessValidationException("A phone number is required for WhatsApp messages.");
        }

        Slot slot = slotRepository.findByIdForUpdate(request.slotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found: " + request.slotId()));

        if (bookingRepository.existsBySlotId(slot.getId())) {
            throw new SlotUnavailableException("Slot is already booked: " + slot.getId());
        }

        WellnessSession session = sessionRepository.findById(request.sessionId())
                .orElseThrow(() -> new ResourceNotFoundException("Wellness session not found: " + request.sessionId()));

        Booking booking = new Booking();
        booking.setCustomerName(name);
        booking.setCustomerEmail(email.toLowerCase(Locale.ROOT));
        booking.setPhone(phone);
        booking.setDetails(request.resolvedNotes());
        booking.setSlot(slot);
        booking.setSession(session);
        booking.setMode(normalizeMode(request.mode()));
        booking.setStatus("pending");
        booking.setContactMethod(contactMethod);
        booking.setEmailStatus("pending");
        booking.setWhatsappStatus("not_requested");

        // The booking is stored first; a mail problem must not block it.
        Booking saved = bookingRepository.save(booking);
        NotificationOutcome outcome = notificationService.notifyBooking(saved, contactMethod);
        saved.setEmailStatus(outcome.emailStatus());
        saved.setWhatsappStatus(outcome.whatsappStatus());
        Booking stored = bookingRepository.save(saved);
        return BookingResponse.fromEntity(stored, outcome.whatsappUrl());
    }

    private String normalizeContactMethod(String value) {
        if (value == null || value.isBlank()) {
            return "email";
        }
        String method = value.trim().toLowerCase(Locale.ROOT);
        if (!CONTACT_METHODS.contains(method)) {
            throw new BusinessValidationException("Choose email, WhatsApp or both for your booking.");
        }
        return method;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public List<BookingResponse> listBookings(String status) {
        List<Booking> bookings;
        if (status == null || status.isBlank() || "all".equalsIgnoreCase(status)) {
            bookings = bookingRepository.findAllByOrderByCreatedAtDesc();
        } else {
            bookings = bookingRepository.findByStatusOrderByCreatedAtDesc(status.toLowerCase(Locale.ROOT));
        }
        return bookings.stream().map(BookingResponse::fromEntity).toList();
    }

    public BookingResponse getBooking(UUID id) {
        Booking booking = bookingRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + id));
        return BookingResponse.fromEntity(booking);
    }

    @Transactional
    public BookingResponse updateBooking(UUID id, BookingUpdateRequest request) {
        Booking booking = bookingRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + id));

        if (request.status() != null) {
            String status = request.status().trim().toLowerCase(Locale.ROOT);
            if (!STATUSES.contains(status)) {
                throw new BusinessValidationException("Unsupported booking status: " + request.status());
            }
            booking.setStatus(status);
        }
        if (request.mode() != null) {
            booking.setMode(normalizeMode(request.mode()));
        }
        if (request.note() != null) {
            booking.setNote(request.note().trim());
        }
        if (request.slotId() != null && !request.slotId().equals(booking.getSlot().getId())) {
            Slot slot = slotRepository.findByIdForUpdate(request.slotId())
                    .orElseThrow(() -> new ResourceNotFoundException("Slot not found: " + request.slotId()));
            if (bookingRepository.existsBySlotIdAndIdNot(slot.getId(), id)) {
                throw new SlotUnavailableException("Slot is already booked: " + slot.getId());
            }
            booking.setSlot(slot);
        }

        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public void cancelBooking(UUID id) {
        if (!bookingRepository.existsById(id)) {
            throw new ResourceNotFoundException("Booking not found: " + id);
        }
        bookingRepository.deleteById(id);
    }

    private String normalizeMode(String mode) {
        if (mode == null || mode.isBlank()) {
            return "online";
        }
        String value = mode.trim().toLowerCase(Locale.ROOT);
        if (!MODES.contains(value)) {
            throw new BusinessValidationException("Booking format must be online or in-person.");
        }
        return value;
    }
}
