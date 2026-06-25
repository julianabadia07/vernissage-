package com.galeria.controller;

import com.galeria.dto.request.PhotoDTOs;
import com.galeria.dto.response.ResponseDTOs;
import com.galeria.service.ContactService;
import com.galeria.service.PhotoService;
import com.galeria.service.PhotographerService;
import com.google.zxing.WriterException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/photographer")
@RequiredArgsConstructor
public class PhotographerController {

    private final PhotoService photoService;
    private final PhotographerService photographerService;
    private final ContactService contactService;

    // --- PROFILE ---

    @GetMapping("/profile")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotographerResponse>> getProfile(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photographerService.getProfile(user.getUsername())));
    }

    @PutMapping("/profile")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotographerResponse>> updateProfile(
            @AuthenticationPrincipal UserDetails user,
            @RequestBody Map<String, String> updates) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photographerService.updateProfile(user.getUsername(), updates)));
    }

    @PostMapping("/profile/image")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotographerResponse>> uploadProfileImage(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photographerService.uploadProfileImage(user.getUsername(), file)));
    }

    // --- PHOTOS ---

    @GetMapping("/photos")
    public ResponseEntity<ResponseDTOs.ApiResponse<List<ResponseDTOs.PhotoResponse>>> getMyPhotos(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photoService.getMyPhotos(user.getUsername())));
    }

    @PostMapping("/photos")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotoResponse>> uploadPhoto(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam("image") MultipartFile image,
            @Valid @ModelAttribute PhotoDTOs.CreatePhotoRequest request)
            throws IOException, WriterException {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                "Photo uploaded successfully",
                photoService.uploadPhoto(user.getUsername(), image, request)));
    }

    @PutMapping("/photos/{photoId}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotoResponse>> updatePhoto(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long photoId,
            @RequestBody PhotoDTOs.UpdatePhotoRequest request) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photoService.updatePhoto(user.getUsername(), photoId, request)));
    }

    @DeleteMapping("/photos/{photoId}")
    public ResponseEntity<ResponseDTOs.ApiResponse<Void>> deletePhoto(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long photoId) {
        photoService.deletePhoto(user.getUsername(), photoId);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok("Photo deleted", null));
    }

    @PostMapping("/photos/{photoId}/regenerate-qr")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotoResponse>> regenerateQr(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long photoId) throws IOException, WriterException {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                "QR code regenerated",
                photoService.regenerateQr(user.getUsername(), photoId)));
    }

    // --- INQUIRIES ---

    @GetMapping("/inquiries")
    public ResponseEntity<ResponseDTOs.ApiResponse<List<Map<String, Object>>>> getInquiries(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                contactService.getMyInquiries(user.getUsername())));
    }

    @PatchMapping("/inquiries/{inquiryId}/read")
    public ResponseEntity<ResponseDTOs.ApiResponse<Void>> markAsRead(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long inquiryId) {
        contactService.markAsRead(user.getUsername(), inquiryId);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok("Marked as read", null));
    }

    @GetMapping("/inquiries/stats")
    public ResponseEntity<ResponseDTOs.ApiResponse<Map<String, Long>>> getInquiryStats(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                contactService.getInquiryStats(user.getUsername())));
    }
}
