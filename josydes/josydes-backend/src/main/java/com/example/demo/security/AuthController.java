package com.example.demo.security;

import com.example.demo.customer.Customer;
import com.example.demo.customer.CustomerService;
import com.example.demo.customer.dto.CustomerAuthResponse;
import com.example.demo.customer.dto.RegisterRequest;
import com.example.demo.security.dto.AdminUserResponse;
import com.example.demo.security.dto.LoginRequest;
import com.example.demo.security.dto.LoginResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CustomerService customerService;

    public AuthController(
            AdminUserRepository adminUserRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            CustomerService customerService
    ) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.customerService = customerService;
    }

    /** Admin sign-in for the admin panel. */
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        AdminUser admin = adminUserRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!passwordEncoder.matches(request.password(), admin.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        String token = jwtService.generateToken(admin);
        return new LoginResponse(
                token,
                "Bearer",
                jwtService.getExpirationSeconds(),
                AdminUserResponse.fromEntity(admin)
        );
    }

    /** Returns the signed-in admin, used when the panel reloads. */
    @GetMapping("/me")
    public AdminUserResponse me(@AuthenticationPrincipal Jwt jwt) {
        String uid = jwt.getClaimAsString("uid");
        String role = jwt.getClaimAsString("role");
        if (uid != null) {
            AdminUser admin = adminUserRepository.findById(UUID.fromString(uid)).orElse(null);
            if (admin != null) {
                return AdminUserResponse.fromEntity(admin);
            }
        }
        return new AdminUserResponse(
                null,
                "Administrator",
                jwt.getSubject(),
                null,
                role == null ? "ADMIN" : role,
                null,
                null,
                true
        );
    }

    /** Customer sign-up on the storefront. */
    @PostMapping("/register")
    public ResponseEntity<CustomerAuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        Customer customer = customerService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(new CustomerAuthResponse(
                customerService.issueToken(customer),
                "Bearer",
                customerService.tokenLifetimeSeconds(),
                customerService.describe(customer)
        ));
    }

    /** Customer sign-in on the storefront. */
    @PostMapping("/customer/login")
    public CustomerAuthResponse customerLogin(@Valid @RequestBody LoginRequest request) {
        Customer customer = customerService.authenticate(request);
        return new CustomerAuthResponse(
                customerService.issueToken(customer),
                "Bearer",
                customerService.tokenLifetimeSeconds(),
                customerService.describe(customer)
        );
    }
}
