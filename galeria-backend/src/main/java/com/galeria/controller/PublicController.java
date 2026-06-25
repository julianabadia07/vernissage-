package com.galeria.controller;

import com.galeria.dto.request.ContactInquiryRequest;
import com.galeria.dto.response.ResponseDTOs;
import com.galeria.service.ContactService;
import com.galeria.service.PhotoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final PhotoService photoService;
    private final ContactService contactService;

    /**
     * Main endpoint hit when a visitor scans a QR code.
     * Returns: the scanned photo + full photographer portfolio + contact info
     */
    @GetMapping("/foto/{photoId}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PublicPortfolioResponse>> getPhotoPortfolio(
            @PathVariable Long photoId) {
        ResponseDTOs.PublicPortfolioResponse portfolio = photoService.getPublicPortfolio(photoId);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(portfolio));
    }

    /**
     * Visitor sends a purchase inquiry to the photographer.
     */
    @PostMapping("/contact/{photographerId}")
    public ResponseEntity<ResponseDTOs.ApiResponse<Map<String, String>>> sendInquiry(
            @PathVariable Long photographerId,
            @Valid @RequestBody ContactInquiryRequest request) {
        Map<String, String> result = contactService.sendInquiry(photographerId, request);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(result));
    }
}
