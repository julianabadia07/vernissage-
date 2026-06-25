package com.galeria.dto.response;

import com.galeria.entity.Photo;
import com.galeria.entity.User;
import com.galeria.enums.PhotoStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ResponseDTOs {

    @Data @Builder
    public static class AuthResponse {
        private String token;
        private String refreshToken;
        private String email;
        private String name;
        private String role;
    }

    @Data @Builder
    public static class PhotographerResponse {
        private Long id;
        private String name;
        private String email;
        private String bio;
        private String profileImageUrl;
        private String phone;
        private String whatsapp;
        private String instagram;
        private String website;
        private boolean active;
        private LocalDateTime createdAt;
        private long photoCount;

        public static PhotographerResponse from(User user, long photoCount) {
            return PhotographerResponse.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .bio(user.getBio())
                    .profileImageUrl(user.getProfileImageUrl())
                    .phone(user.getPhone())
                    .whatsapp(user.getWhatsapp())
                    .instagram(user.getInstagram())
                    .website(user.getWebsite())
                    .active(user.isActive())
                    .createdAt(user.getCreatedAt())
                    .photoCount(photoCount)
                    .build();
        }
    }

    @Data @Builder
    public static class PhotoResponse {
        private Long id;
        private String title;
        private String description;
        private String technique;
        private String dimensions;
        private String edition;
        private BigDecimal price;
        private String currency;
        private boolean priceOnRequest;
        private String imageUrl;
        private String thumbnailUrl;
        private String qrCodeUrl;
        private String publicUrl;
        private int scanCount;
        private PhotoStatus status;
        private boolean featured;
        private LocalDateTime createdAt;
        private PhotographerBriefResponse photographer;

        public static PhotoResponse from(Photo photo) {
            return PhotoResponse.builder()
                    .id(photo.getId())
                    .title(photo.getTitle())
                    .description(photo.getDescription())
                    .technique(photo.getTechnique())
                    .dimensions(photo.getDimensions())
                    .edition(photo.getEdition())
                    .price(photo.getPrice())
                    .currency(photo.getCurrency())
                    .priceOnRequest(photo.isPriceOnRequest())
                    .imageUrl(photo.getImageUrl())
                    .thumbnailUrl(photo.getThumbnailUrl())
                    .qrCodeUrl(photo.getQrCodeUrl())
                    .publicUrl(photo.getPublicUrl())
                    .scanCount(photo.getScanCount())
                    .status(photo.getStatus())
                    .featured(photo.isFeatured())
                    .createdAt(photo.getCreatedAt())
                    .photographer(PhotographerBriefResponse.from(photo.getPhotographer()))
                    .build();
        }
    }

    @Data @Builder
    public static class PhotographerBriefResponse {
        private Long id;
        private String name;
        private String profileImageUrl;
        private String whatsapp;
        private String instagram;
        private String website;

        public static PhotographerBriefResponse from(User user) {
            return PhotographerBriefResponse.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .profileImageUrl(user.getProfileImageUrl())
                    .whatsapp(user.getWhatsapp())
                    .instagram(user.getInstagram())
                    .website(user.getWebsite())
                    .build();
        }
    }

    @Data @Builder
    public static class PublicPortfolioResponse {
        private PhotographerResponse photographer;
        private PhotoResponse scannedPhoto;
        private List<PhotoResponse> portfolio;
    }

    @Data @Builder
    public static class ApiResponse<T> {
        private boolean success;
        private String message;
        private T data;

        public static <T> ApiResponse<T> ok(T data) {
            return ApiResponse.<T>builder().success(true).data(data).build();
        }

        public static <T> ApiResponse<T> ok(String message, T data) {
            return ApiResponse.<T>builder().success(true).message(message).data(data).build();
        }

        public static <T> ApiResponse<T> error(String message) {
            return ApiResponse.<T>builder().success(false).message(message).build();
        }
    }
}
