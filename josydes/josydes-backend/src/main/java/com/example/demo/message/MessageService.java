package com.example.demo.message;

import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.message.dto.MessageRequest;
import com.example.demo.message.dto.MessageResponse;
import com.example.demo.message.dto.MessageUpdateRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class MessageService {

    private static final Set<String> STATUSES = Set.of("new", "read", "replied", "archived");

    private final MessageRepository messageRepository;

    public MessageService(MessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    @Transactional
    public MessageResponse create(MessageRequest request) {
        if (request.name() == null || request.name().isBlank()) {
            throw new BusinessValidationException("Your name is required.");
        }
        if (request.email() == null || !request.email().trim().matches("^\\S+@\\S+\\.\\S+$")) {
            throw new BusinessValidationException("A valid email address is required.");
        }
        if (request.message() == null || request.message().trim().length() < 10) {
            throw new BusinessValidationException("Write at least 10 characters so we can help.");
        }

        Message message = new Message();
        message.setName(request.name().trim());
        message.setEmail(request.email().trim().toLowerCase(Locale.ROOT));
        message.setPhone(blankToNull(request.phone()));
        message.setTopic(blankToNull(request.topic()));
        message.setMessage(request.message().trim());
        message.setStatus("new");
        return MessageResponse.fromEntity(messageRepository.save(message));
    }

    public List<MessageResponse> list(String status) {
        List<Message> messages;
        if (status == null || status.isBlank() || "all".equalsIgnoreCase(status)) {
            messages = messageRepository.findAllByOrderByCreatedAtDesc();
        } else {
            messages = messageRepository.findByStatusOrderByCreatedAtDesc(status.toLowerCase(Locale.ROOT));
        }
        return messages.stream().map(MessageResponse::fromEntity).toList();
    }

    @Transactional
    public MessageResponse update(UUID id, MessageUpdateRequest request) {
        Message message = messageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found: " + id));
        if (request.status() != null) {
            String status = request.status().trim().toLowerCase(Locale.ROOT);
            if (!STATUSES.contains(status)) {
                throw new BusinessValidationException("Unsupported message status: " + request.status());
            }
            message.setStatus(status);
        }
        return MessageResponse.fromEntity(messageRepository.save(message));
    }

    @Transactional
    public void delete(UUID id) {
        if (!messageRepository.existsById(id)) {
            throw new ResourceNotFoundException("Message not found: " + id);
        }
        messageRepository.deleteById(id);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
