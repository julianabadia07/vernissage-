package com.galeria.service;

import com.galeria.dto.request.ContactInquiryRequest;
import com.galeria.dto.response.ResponseDTOs;
import com.galeria.entity.ContactInquiry;
import com.galeria.entity.Photo;
import com.galeria.entity.User;
import com.galeria.exception.ResourceNotFoundException;
import com.galeria.repository.ContactInquiryRepository;
import com.galeria.repository.PhotoRepository;
import com.galeria.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContactService {

    private final ContactInquiryRepository inquiryRepository;
    private final PhotoRepository photoRepository;
    private final UserRepository userRepository;

    @Transactional
    public Map<String, String> sendInquiry(Long photographerId, ContactInquiryRequest request) {
        User photographer = userRepository.findById(photographerId)
                .orElseThrow(() -> new ResourceNotFoundException("Photographer not found"));

        Photo photo = null;
        if (request.getPhotoId() != null) {
            photo = photoRepository.findById(request.getPhotoId()).orElse(null);
        }

        ContactInquiry inquiry = ContactInquiry.builder()
                .visitorName(request.getVisitorName())
                .visitorEmail(request.getVisitorEmail())
                .visitorPhone(request.getVisitorPhone())
                .message(request.getMessage())
                .photo(photo)
                .photographer(photographer)
                .status("PENDING")
                .build();

        inquiryRepository.save(inquiry);

        log.info("New inquiry from {} for photographer {}", request.getVisitorEmail(), photographer.getName());

        return Map.of(
                "message", "Your inquiry has been sent successfully. The photographer will contact you shortly.",
                "photographerWhatsapp", photographer.getWhatsapp() != null ? photographer.getWhatsapp() : ""
        );
    }

    public List<Map<String, Object>> getMyInquiries(String photographerEmail) {
        User photographer = userRepository.findByEmail(photographerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Photographer not found"));

        return inquiryRepository.findByPhotographerOrderByCreatedAtDesc(photographer).stream()
                .map(i -> Map.of(
                        "id", (Object) i.getId(),
                        "visitorName", i.getVisitorName(),
                        "visitorEmail", i.getVisitorEmail(),
                        "visitorPhone", i.getVisitorPhone() != null ? i.getVisitorPhone() : "",
                        "message", i.getMessage(),
                        "photoTitle", i.getPhoto() != null ? i.getPhoto().getTitle() : "General inquiry",
                        "status", i.getStatus(),
                        "createdAt", i.getCreatedAt().toString()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(String photographerEmail, Long inquiryId) {
        ContactInquiry inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry not found"));
        if (inquiry.getPhotographer().getEmail().equals(photographerEmail)) {
            inquiry.setStatus("READ");
            inquiryRepository.save(inquiry);
        }
    }

    public Map<String, Long> getInquiryStats(String photographerEmail) {
        User photographer = userRepository.findByEmail(photographerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Photographer not found"));
        return Map.of(
                "total", inquiryRepository.countByPhotographerAndStatus(photographer, "PENDING")
                        + inquiryRepository.countByPhotographerAndStatus(photographer, "READ"),
                "pending", inquiryRepository.countByPhotographerAndStatus(photographer, "PENDING")
        );
    }
}
