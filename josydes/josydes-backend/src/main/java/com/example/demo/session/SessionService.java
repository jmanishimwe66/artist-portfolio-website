package com.example.demo.session;

import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.session.dto.SessionRequest;
import com.example.demo.session.dto.SessionResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class SessionService {

    private final SessionRepository repository;

    public SessionService(SessionRepository repository) {
        this.repository = repository;
    }

    /** Returns the wellness session catalogue, optionally only bookable ones. */
    public List<SessionResponse> findAllSessions(Boolean active) {
        return repository.findAll().stream()
                .filter(s -> active == null || Boolean.valueOf(active).equals(s.getActive() == null || s.getActive()))
                .map(SessionResponse::fromEntity)
                .toList();
    }

    public List<SessionResponse> findAllSessions() {
        return findAllSessions(null);
    }

    public SessionResponse findSessionById(UUID sessionId) {
        WellnessSession entity = repository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Wellness session not found: " + sessionId));
        return SessionResponse.fromEntity(entity);
    }

    @Transactional
    public SessionResponse registerSession(SessionRequest payload) {
        WellnessSession entity = new WellnessSession();
        copyFields(entity, payload);
        return SessionResponse.fromEntity(repository.save(entity));
    }

    @Transactional
    public SessionResponse modifySession(UUID sessionId, SessionRequest payload) {
        WellnessSession entity = repository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Wellness session not found: " + sessionId));
        copyFields(entity, payload);
        return SessionResponse.fromEntity(repository.save(entity));
    }

    @Transactional
    public void removeSession(UUID sessionId) {
        if (!repository.existsById(sessionId)) {
            throw new ResourceNotFoundException("Wellness session not found: " + sessionId);
        }
        repository.deleteById(sessionId);
    }

    private void copyFields(WellnessSession target, SessionRequest source) {
        String name = source.resolvedName();
        if (name == null || name.isBlank()) {
            throw new BusinessValidationException("A session name is required.");
        }
        Integer minutes = source.resolvedMinutes();
        if (minutes == null || minutes <= 0) {
            throw new BusinessValidationException("Session length must be greater than 0 minutes.");
        }
        if (source.price() == null) {
            throw new BusinessValidationException("A price is required.");
        }
        target.setSessionType(name);
        target.setPrice(source.price().normalized());
        target.setDurationMin(minutes);
        target.setDescription(source.resolvedBlurb());
        target.setActive(source.active() == null || source.active());
    }
}
