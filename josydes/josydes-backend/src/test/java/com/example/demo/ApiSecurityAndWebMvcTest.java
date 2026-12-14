package com.example.demo;

import com.example.demo.booking.BookingController;
import com.example.demo.booking.BookingService;
import com.example.demo.booking.dto.BookingRequest;
import com.example.demo.booking.dto.BookingResponse;
import com.example.demo.common.GlobalExceptionHandler;
import com.example.demo.common.Price;
import com.example.demo.common.exception.SlotUnavailableException;
import com.example.demo.customer.CustomerService;
import com.example.demo.product.ProductCategory;
import com.example.demo.product.ProductController;
import com.example.demo.product.ProductService;
import com.example.demo.security.AdminUser;
import com.example.demo.security.AdminUserRepository;
import com.example.demo.security.AuthController;
import com.example.demo.security.JwtService;
import com.example.demo.security.SecurityConfig;
import com.example.demo.session.SessionController;
import com.example.demo.session.SessionService;
import com.example.demo.session.dto.SessionRequest;
import com.example.demo.session.dto.SessionResponse;
import com.example.demo.slot.SlotController;
import com.example.demo.slot.SlotService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        ProductController.class,
        SessionController.class,
        SlotController.class,
        BookingController.class,
        AuthController.class
})
@Import({SecurityConfig.class, JwtService.class, GlobalExceptionHandler.class})
class ApiSecurityAndWebMvcTest {

    private static final Pattern TOKEN_PATTERN = Pattern.compile("\"accessToken\"\\s*:\\s*\"([^\"]+)\"");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private ProductService productService;

    @MockitoBean
    private SessionService sessionService;

    @MockitoBean
    private SlotService slotService;

    @MockitoBean
    private BookingService bookingService;

    @MockitoBean
    private AdminUserRepository adminUserRepository;

    @MockitoBean
    private CustomerService customerService;

    @Test
    void publicReadEndpointsAreAccessibleWithoutAuth() throws Exception {
        when(productService.listProducts(null, null, null, null)).thenReturn(List.of());
        when(sessionService.findAllSessions(null)).thenReturn(List.of());
        when(slotService.listSlots(null, null, null)).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/products")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/sessions")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/slots")).andExpect(status().isOk());
    }

    @Test
    void adminEndpointsRejectUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/api/v1/bookings")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginIssuesJwtAndAuthorizesAdminRequests() throws Exception {
        AdminUser admin = new AdminUser();
        admin.setId(UUID.randomUUID());
        admin.setEmail("admin@josydes.com");
        admin.setPasswordHash(passwordEncoder.encode("Admin123!"));
        admin.setRole("ADMIN");

        when(adminUserRepository.findByEmailIgnoreCase("admin@josydes.com"))
                .thenReturn(Optional.of(admin));

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@josydes.com","password":"Admin123!"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andReturn();

        Matcher matcher = TOKEN_PATTERN.matcher(loginResult.getResponse().getContentAsString());
        assertThat(matcher.find()).isTrue();
        String token = matcher.group(1);

        UUID sessionId = UUID.randomUUID();
        when(sessionService.registerSession(any(SessionRequest.class)))
                .thenReturn(                        new SessionResponse(
                        sessionId,
                        "Aromatherapy",
                        "Aromatherapy",
                        new Price(50000L, new BigDecimal("40.00")),
                        60,
                        60,
                        "Relaxing session",
                        "Relaxing session",
                        true
                ));

        mockMvc.perform(post("/api/v1/sessions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "sessionType": "Aromatherapy",
                                  "price": {"rwf": 50000, "usd": 40.00},
                                  "durationMin": 60,
                                  "description": "Relaxing session"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(sessionId.toString()))
                .andExpect(jsonPath("$.sessionType").value("Aromatherapy"));
    }

    @Test
    void loginRejectsWrongPassword() throws Exception {
        AdminUser admin = new AdminUser();
        admin.setId(UUID.randomUUID());
        admin.setEmail("admin@josydes.com");
        admin.setPasswordHash(passwordEncoder.encode("Admin123!"));
        admin.setRole("ADMIN");

        when(adminUserRepository.findByEmailIgnoreCase("admin@josydes.com"))
                .thenReturn(Optional.of(admin));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@josydes.com","password":"wrong-password"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.title").value("Unauthorized"));
    }

    @Test
    void publicBookingReturnsCreatedAndMapsSlotConflictTo409() throws Exception {
        UUID bookingId = UUID.randomUUID();
        UUID slotId = UUID.randomUUID();
        UUID sessionId = UUID.randomUUID();
        Instant begin = Instant.parse("2027-01-15T09:00:00Z");
        Instant end = Instant.parse("2027-01-15T10:00:00Z");

        when(bookingService.createBooking(any(BookingRequest.class)))
                .thenReturn(new BookingResponse(
                        bookingId, "BK-ABC123", "Alice", "Alice", "alice@example.com", "alice@example.com",
                        "+250788111222", "First visit", "First visit", "pending", "online", null,
                        slotId, begin, end, "2026-12-10", "11:00", sessionId, "Aromatherapy", "Aromatherapy",
                        new Price(50000L, new BigDecimal("40.00")),
                        "email", "skipped", "not_requested", null, Instant.now()
                ))
                .thenThrow(new SlotUnavailableException("Slot is already booked: " + slotId));

        String payload = """
                {
                  "customerName": "Alice",
                  "customerEmail": "alice@example.com",
                  "phone": "+250788111222",
                  "details": "First visit",
                  "slotId": "%s",
                  "sessionId": "%s"
                }
                """.formatted(slotId, sessionId);

        mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(bookingId.toString()));

        mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title").value("Slot Unavailable"));
    }
}
