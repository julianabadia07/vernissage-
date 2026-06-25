package com.galeria.controller;

import com.galeria.dto.request.AuthDTOs;
import com.galeria.dto.response.ResponseDTOs;
import com.galeria.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.AuthResponse>> login(
            @Valid @RequestBody AuthDTOs.LoginRequest request) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(authService.login(request)));
    }

    @PostMapping("/register/photographer")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.AuthResponse>> registerPhotographer(
            @Valid @RequestBody AuthDTOs.RegisterPhotographerRequest request) {
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(
                "Photographer registered successfully",
                authService.registerPhotographer(request)));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.AuthResponse>> refresh(
            @RequestHeader("Authorization") String bearerToken) {
        String token = bearerToken.replace("Bearer ", "");
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.ok(authService.refreshToken(token)));
    }
}
