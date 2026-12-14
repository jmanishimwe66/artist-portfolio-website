package com.example.demo.security;

import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.security.dto.AdminUserResponse;
import com.example.demo.security.dto.PasswordChangeRequest;
import com.example.demo.security.dto.ProfileResponse;
import com.example.demo.security.dto.ProfileUpdateRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * The signed-in administrator's own account settings.
 * Only the holder of a valid admin token can read or change these values.
 */
@RestController
@RequestMapping("/api/v1/auth")
public class AdminProfileController {

    private static final Pattern EMAIL = Pattern.compile("^\\S+@\\S+\\.\\S+$");
    private static final Pattern PHONE = Pattern.compile("^\\+?[0-9][0-9\\s\\-()]{6,19}$");
    private static final int MIN_PASSWORD = 8;

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AdminProfileController(
            AdminUserRepository adminUserRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @GetMapping("/profile")
    public AdminUserResponse profile(@AuthenticationPrincipal Jwt jwt) {
        return AdminUserResponse.fromEntity(current(jwt));
    }

    @Transactional
    @PatchMapping("/profile")
    public ProfileResponse updateProfile(@AuthenticationPrincipal Jwt jwt, @RequestBody ProfileUpdateRequest request) {
        AdminUser admin = current(jwt);

        if (request.name() != null) {
            String name = request.name().trim();
            if (name.isEmpty()) {
                throw new BusinessValidationException("Your full name is required.");
            }
            if (name.length() > 120) {
                throw new BusinessValidationException("Your full name must be 120 characters or fewer.");
            }
            admin.setName(name);
        }

        if (request.email() != null) {
            String email = request.email().trim().toLowerCase(Locale.ROOT);
            if (!EMAIL.matcher(email).matches()) {
                throw new BusinessValidationException("Enter a valid email address, like name@example.com.");
            }
            adminUserRepository.findByEmailIgnoreCase(email)
                    .filter(other -> !other.getId().equals(admin.getId()))
                    .ifPresent(other -> {
                        throw new BusinessValidationException("Another admin account already uses this email address.");
                    });
            admin.setEmail(email);
        }

        if (request.phone() != null) {
            String phone = request.phone().trim();
            if (phone.isEmpty()) {
                admin.setPhone(null);
            } else if (!PHONE.matcher(phone).matches()) {
                throw new BusinessValidationException("Enter a valid phone number, for example +250785435158.");
            } else {
                admin.setPhone(phone);
            }
        }

        if (request.avatar() != null) {
            String avatar = request.avatar().trim();
            if (avatar.isEmpty()) {
                admin.setAvatar(null);
            } else if (avatar.length() > 500) {
                throw new BusinessValidationException("That picture address is too long.");
            } else if (!(avatar.startsWith("/uploads/") || avatar.startsWith("https://") || avatar.startsWith("http://"))) {
                throw new BusinessValidationException("Upload the picture first, then save your profile.");
            } else {
                admin.setAvatar(avatar);
            }
        }

        if (request.notificationEmail() != null) {
            String notify = request.notificationEmail().trim();
            if (notify.isEmpty()) {
                admin.setNotificationEmail(null);
            } else if (!EMAIL.matcher(notify).matches()) {
                throw new BusinessValidationException("Enter a valid notification email address.");
            } else {
                admin.setNotificationEmail(notify.toLowerCase(Locale.ROOT));
            }
        }

        if (request.notifyEmailEnabled() != null) {
            admin.setNotifyEmailEnabled(request.notifyEmailEnabled());
        }

        AdminUser saved = adminUserRepository.save(admin);
        String token = jwtService.generateToken(saved);
        return new ProfileResponse(AdminUserResponse.fromEntity(saved), token, jwtService.getExpirationSeconds());
    }

    @Transactional
    @PostMapping("/password")
    public Map<String, String> changePassword(@AuthenticationPrincipal Jwt jwt, @RequestBody PasswordChangeRequest request) {
        AdminUser admin = current(jwt);

        if (request.currentPassword() == null || request.currentPassword().isEmpty()) {
            throw new BusinessValidationException("Enter your current password.");
        }
        if (!passwordEncoder.matches(request.currentPassword(), admin.getPasswordHash())) {
            throw new BusinessValidationException("Your current password is not correct.");
        }
        String next = request.newPassword() == null ? "" : request.newPassword();
        if (next.length() < MIN_PASSWORD) {
            throw new BusinessValidationException("Your new password must be at least " + MIN_PASSWORD + " characters.");
        }
        if (!next.equals(request.confirmPassword())) {
            throw new BusinessValidationException("The new password and its confirmation do not match.");
        }
        if (passwordEncoder.matches(next, admin.getPasswordHash())) {
            throw new BusinessValidationException("Choose a new password that is different from the current one.");
        }

        admin.setPasswordHash(passwordEncoder.encode(next));
        adminUserRepository.save(admin);
        return Map.of("message", "Your password has been updated.");
    }

    private AdminUser current(Jwt jwt) {
        String uid = jwt.getClaimAsString("uid");
        if (uid == null) {
            throw new ResourceNotFoundException("Admin account not found.");
        }
        return adminUserRepository.findById(UUID.fromString(uid))
                .orElseThrow(() -> new ResourceNotFoundException("Admin account not found."));
    }
}
