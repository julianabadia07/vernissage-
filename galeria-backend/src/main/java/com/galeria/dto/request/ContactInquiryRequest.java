package com.galeria.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ContactInquiryRequest {
    @NotBlank
    private String visitorName;
    @NotBlank @Email
    private String visitorEmail;
    private String visitorPhone;
    @NotBlank
    private String message;
    private Long photoId;
}
