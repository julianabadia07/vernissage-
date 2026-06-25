package com.galeria.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;

public class PhotoDTOs {

    @Data
    public static class CreatePhotoRequest {
        @NotBlank
        private String title;
        private String description;
        private String technique;
        private String dimensions;
        private String edition;
        private BigDecimal price;
        private String currency = "USD";
        private boolean priceOnRequest = false;
        private boolean featured = false;
    }

    @Data
    public static class UpdatePhotoRequest {
        private String title;
        private String description;
        private String technique;
        private String dimensions;
        private String edition;
        private BigDecimal price;
        private String currency;
        private Boolean priceOnRequest;
        private Boolean featured;
        private String status;
    }
}
