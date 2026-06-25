package com.galeria.controller;

import com.galeria.dto.request.AuthDTOs;
import com.galeria.dto.response.ResponseDTOs;
import com.galeria.service.AuthService;
import com.galeria.service.PhotoService;
import com.galeria.service.PhotographerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final PhotographerService photographerService;
    private final PhotoService photoService;
    private final AuthService authService;

    // --- PHOTOGRAPHERS ---

    @GetMapping("/photographers")
    public ResponseEntity<ResponseDTOs.ApiResponse<List<ResponseDTOs.PhotographerResponse>>> getAllPhotographers() {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photographerService.getAllPhotographers()));
    }

    @PostMapping("/photographers")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.AuthResponse>> createPhotographer(
            @Valid @RequestBody AuthDTOs.RegisterPhotographerRequest request) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                "Photographer created successfully",
                authService.registerPhotographer(request)));
    }

    @PatchMapping("/photographers/{id}/toggle-active")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotographerResponse>> togglePhotographerActive(
            @PathVariable Long id) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photographerService.toggleActive(id)));
    }

    // --- PHOTOS ---

    @GetMapping("/photos")
    public ResponseEntity<ResponseDTOs.ApiResponse<Page<ResponseDTOs.PhotoResponse>>> getAllPhotos(
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photoService.getAllPhotos(pageable)));
    }

    @GetMapping("/photographers/{photographerId}/photos")
    public ResponseEntity<ResponseDTOs.ApiResponse<Page<ResponseDTOs.PhotoResponse>>> getPhotographerPhotos(
            @PathVariable Long photographerId,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photoService.getPhotosByPhotographer(photographerId, pageable)));
    }

    @PatchMapping("/photos/{photoId}/status")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.PhotoResponse>> updatePhotoStatus(
            @PathVariable Long photoId,
            @RequestParam String status) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                photoService.adminUpdateStatus(photoId, status)));
    }
}
