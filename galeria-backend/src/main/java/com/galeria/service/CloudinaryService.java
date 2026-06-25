package com.galeria.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@Slf4j
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryService(
            @Value("${cloudinary.cloud-name}") String cloudName,
            @Value("${cloudinary.api-key}") String apiKey,
            @Value("${cloudinary.api-secret}") String apiSecret) {
        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true
        ));
    }

   public Map<String, String> uploadPhoto(MultipartFile file, Long photographerId) throws IOException {
    String folder = "galeria/photos/" + photographerId;
    Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
            "folder", folder,
            "resource_type", "image"
    ));

    String originalUrl = (String) result.get("secure_url");

    return Map.of(
            "url", originalUrl,
            "publicId", (String) result.get("public_id"),
            "thumbnail", generateThumbnailUrl(originalUrl)
    );
}

    public Map<String, String> uploadProfileImage(MultipartFile file, Long userId) throws IOException {
        String folder = "galeria/profiles";
        Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "folder", folder,
                "public_id", "photographer_" + userId,
                "resource_type", "image",
                "overwrite", true,
                "transformation", ObjectUtils.asMap(
                        "width", 400,
                        "height", 400,
                        "crop", "fill",
                        "gravity", "face"
                )
        ));
        return Map.of(
                "url", (String) result.get("secure_url"),
                "publicId", (String) result.get("public_id")
        );
    }

    public Map<String, String> uploadQrCode(byte[] qrBytes, Long photoId) throws IOException {
        Map<?, ?> result = cloudinary.uploader().upload(qrBytes, ObjectUtils.asMap(
                "folder", "galeria/qrcodes",
                "public_id", "qr_photo_" + photoId,
                "resource_type", "image",
                "overwrite", true
        ));
        return Map.of(
                "url", (String) result.get("secure_url"),
                "publicId", (String) result.get("public_id")
        );
    }

    public void deleteImage(String publicId) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (IOException e) {
            log.error("Error deleting image from Cloudinary: {}", publicId, e);
        }
    }

    private String generateThumbnailUrl(String originalUrl) {
        // Insert Cloudinary transformation for thumbnail
        return originalUrl.replace("/upload/", "/upload/c_fill,w_400,h_300,q_auto/");
    }
}
