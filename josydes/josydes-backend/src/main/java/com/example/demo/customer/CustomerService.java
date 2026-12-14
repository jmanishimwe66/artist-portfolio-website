package com.example.demo.customer;

import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.customer.dto.CustomerRequest;
import com.example.demo.customer.dto.CustomerResponse;
import com.example.demo.customer.dto.RegisterRequest;
import com.example.demo.order.OrderRepository;
import com.example.demo.security.JwtService;
import com.example.demo.security.dto.LoginRequest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public CustomerService(
            CustomerRepository customerRepository,
            OrderRepository orderRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public List<CustomerResponse> list(String search, String status, String role) {
        String needle = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return customerRepository.findAll().stream()
                .filter(c -> status == null || status.isBlank() || "all".equalsIgnoreCase(status)
                        || status.equalsIgnoreCase(c.getStatus()))
                .filter(c -> role == null || role.isBlank() || "all".equalsIgnoreCase(role)
                        || role.equalsIgnoreCase(c.getRole()))
                .filter(c -> needle.isEmpty()
                        || contains(c.getName(), needle)
                        || contains(c.getEmail(), needle))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::describe)
                .toList();
    }

    public CustomerResponse get(UUID id) {
        return describe(find(id));
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        String name = requireName(request.name());
        String email = requireEmail(request.email());
        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessValidationException("An account with this email already exists.");
        }
        Customer customer = new Customer();
        customer.setName(name);
        customer.setEmail(email.toLowerCase(Locale.ROOT));
        customer.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        applyOptionalFields(customer, request);
        customer.setRole(normalizeRole(request.role()));
        customer.setStatus(normalizeStatus(request.status()));
        return describe(customerRepository.save(customer));
    }

    @Transactional
    public CustomerResponse update(UUID id, CustomerRequest request) {
        Customer customer = find(id);
        if (request.name() != null) {
            customer.setName(requireName(request.name()));
        }
        if (request.email() != null) {
            String email = requireEmail(request.email());
            customerRepository.findByEmailIgnoreCase(email)
                    .filter(other -> !other.getId().equals(id))
                    .ifPresent(other -> {
                        throw new BusinessValidationException("An account with this email already exists.");
                    });
            customer.setEmail(email.toLowerCase(Locale.ROOT));
        }
        applyOptionalFields(customer, request);
        if (request.role() != null) {
            customer.setRole(normalizeRole(request.role()));
        }
        if (request.status() != null) {
            customer.setStatus(normalizeStatus(request.status()));
        }
        return describe(customerRepository.save(customer));
    }

    @Transactional
    public void delete(UUID id) {
        if (!customerRepository.existsById(id)) {
            throw new ResourceNotFoundException("Account not found: " + id);
        }
        customerRepository.deleteById(id);
    }

    @Transactional
    public Customer register(RegisterRequest request) {
        String email = requireEmail(request.email());
        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessValidationException("An account with this email already exists.");
        }
        if (request.password() == null || request.password().length() < 8) {
            throw new BusinessValidationException("Use a password with at least 8 characters.");
        }
        Customer customer = new Customer();
        customer.setName(requireName(request.name()));
        customer.setEmail(email.toLowerCase(Locale.ROOT));
        customer.setPhone(blankToNull(request.phone()));
        customer.setPasswordHash(passwordEncoder.encode(request.password()));
        customer.setRole("customer");
        customer.setStatus("active");
        return customerRepository.save(customer);
    }

    public Customer authenticate(LoginRequest request) {
        Customer customer = customerRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));
        if (!passwordEncoder.matches(request.password(), customer.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }
        if ("suspended".equalsIgnoreCase(customer.getStatus())) {
            throw new BusinessValidationException("This account is suspended. Contact JOSYDES for help.");
        }
        return customer;
    }

    public String issueToken(Customer customer) {
        return jwtService.generateToken(customer.getId(), customer.getEmail(), customer.getRole().toUpperCase(Locale.ROOT));
    }

    public long tokenLifetimeSeconds() {
        return jwtService.getExpirationSeconds();
    }

    private Customer find(UUID id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + id));
    }

    public CustomerResponse describe(Customer customer) {
        long orders = orderRepository.countByCustomerEmailIgnoreCase(customer.getEmail());
        return CustomerResponse.fromEntity(customer, orders, 0);
    }

    private void applyOptionalFields(Customer customer, CustomerRequest request) {
        if (request.phone() != null) {
            customer.setPhone(blankToNull(request.phone()));
        }
        if (request.avatar() != null) {
            customer.setAvatar(blankToNull(request.avatar()));
        }
    }

    private String requireName(String name) {
        if (name == null || name.isBlank()) {
            throw new BusinessValidationException("A full name is required.");
        }
        return name.trim();
    }

    private String requireEmail(String email) {
        if (email == null || !email.trim().matches("^\\S+@\\S+\\.\\S+$")) {
            throw new BusinessValidationException("A valid email address is required.");
        }
        return email.trim();
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return "customer";
        }
        String value = role.trim().toLowerCase(Locale.ROOT);
        if (!value.equals("customer") && !value.equals("staff")) {
            throw new BusinessValidationException("Role must be customer or staff.");
        }
        return value;
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "active";
        }
        String value = status.trim().toLowerCase(Locale.ROOT);
        if (!value.equals("active") && !value.equals("suspended")) {
            throw new BusinessValidationException("Status must be active or suspended.");
        }
        return value;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private boolean contains(String value, String needle) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
    }
}
