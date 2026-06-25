package com.galeria.service;

import com.galeria.dto.request.PhotoDTOs;
import com.galeria.dto.response.ResponseDTOs;
import com.galeria.entity.Photo;
import com.galeria.entity.User;
import com.galeria.enums.PhotoStatus;
import com.galeria.exception.BadRequestException;
import com.galeria.exception.ResourceNotFoundException;
import com.galeria.repository.PhotoRepository;
import com.galeria.repository.UserRepository;
import com.google.zxing.WriterException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PhotoService {

    private final PhotoRepository photoRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;
    private final QrCodeService qrCodeService;

    // =============================================
    // PUBLIC ENDPOINTS
    // =============================================

    @Transactional
    public ResponseDTOs.PublicPortfolioResponse getPublicPortfolio(Long photoId) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found"));

        // Increment scan counter
        photoRepository.incrementScanCount(photoId);

        User photographer = photo.getPhotographer();

        // Get all active photos from same photographer
        List<Photo> portfolio = photoRepository
                .findByPhotographerAndStatusOrderByCreatedAtDesc(photographer, PhotoStatus.ACTIVE);

        List<ResponseDTOs.PhotoResponse> portfolioResponses = portfolio.stream()
                .map(ResponseDTOs.PhotoResponse::from)
                .collect(Collectors.toList());

        long photoCount = photoRepository.countByPhotographer(photographer);

        return ResponseDTOs.PublicPortfolioResponse.builder()
                .photographer(ResponseDTOs.PhotographerResponse.from(photographer, photoCount))
                .scannedPhoto(ResponseDTOs.PhotoResponse.from(photo))
                .portfolio(portfolioResponses)
                .build();
    }

    // =============================================
    // PHOTOGRAPHER ENDPOINTS
    // =============================================

    @Transactional
    public ResponseDTOs.PhotoResponse uploadPhoto(
            String photographerEmail,
            MultipartFile imageFile,
            PhotoDTOs.CreatePhotoRequest request) throws IOException, WriterException {

        User photographer = userRepository.findByEmail(photographerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Photographer not found"));

        // 1. Upload image to Cloudinary
        Map<String, String> imageData = cloudinaryService.uploadPhoto(imageFile, photographer.getId());

        // 2. Create the photo record (need ID first)
        Photo photo = Photo.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .technique(request.getTechnique())
                .dimensions(request.getDimensions())
                .edition(request.getEdition())
                .price(request.getPrice())
                .currency(request.getCurrency())
                .priceOnRequest(request.isPriceOnRequest())
                .imageUrl(imageData.get("url"))
                .imagePublicId(imageData.get("publicId"))
                .thumbnailUrl(imageData.get("thumbnail"))
                .featured(request.isFeatured())
                .status(PhotoStatus.ACTIVE)
                .photographer(photographer)
                .build();

        photo = photoRepository.save(photo);

        // 3. Generate QR code pointing to public URL
        String publicUrl = qrCodeService.buildPhotoUrl(photo.getId());
        byte[] qrBytes = qrCodeService.generateQrCode(photo.getId());

        // 4. Upload QR to Cloudinary
        Map<String, String> qrData = cloudinaryService.uploadQrCode(qrBytes, photo.getId());

        // 5. Update photo with QR data
        photo.setPublicUrl(publicUrl);
        photo.setQrCodeUrl(qrData.get("url"));
        photo.setQrCodePublicId(qrData.get("publicId"));

        photo = photoRepository.save(photo);
        log.info("Photo uploaded: {} with QR: {}", photo.getId(), photo.getQrCodeUrl());

        return ResponseDTOs.PhotoResponse.from(photo);
    }

    public List<ResponseDTOs.PhotoResponse> getMyPhotos(String photographerEmail) {
        User photographer = userRepository.findByEmail(photographerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Photographer not found"));

        return photoRepository
                .findByPhotographerAndStatusNot(photographer, PhotoStatus.INACTIVE)
                .stream()
                .map(ResponseDTOs.PhotoResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public ResponseDTOs.PhotoResponse updatePhoto(
            String photographerEmail,
            Long photoId,
            PhotoDTOs.UpdatePhotoRequest request) {

        Photo photo = getPhotoOwnedBy(photoId, photographerEmail);

        if (request.getTitle() != null) photo.setTitle(request.getTitle());
        if (request.getDescription() != null) photo.setDescription(request.getDescription());
        if (request.getTechnique() != null) photo.setTechnique(request.getTechnique());
        if (request.getDimensions() != null) photo.setDimensions(request.getDimensions());
        if (request.getEdition() != null) photo.setEdition(request.getEdition());
        if (request.getPrice() != null) photo.setPrice(request.getPrice());
        if (request.getCurrency() != null) photo.setCurrency(request.getCurrency());
        if (request.getPriceOnRequest() != null) photo.setPriceOnRequest(request.getPriceOnRequest());
        if (request.getFeatured() != null) photo.setFeatured(request.getFeatured());
        if (request.getStatus() != null) photo.setStatus(PhotoStatus.valueOf(request.getStatus()));

        return ResponseDTOs.PhotoResponse.from(photoRepository.save(photo));
    }

    @Transactional
    public void deletePhoto(String photographerEmail, Long photoId) {
        Photo photo = getPhotoOwnedBy(photoId, photographerEmail);

        // Delete from Cloudinary
        if (photo.getImagePublicId() != null)
            cloudinaryService.deleteImage(photo.getImagePublicId());
        if (photo.getQrCodePublicId() != null)
            cloudinaryService.deleteImage(photo.getQrCodePublicId());

        photoRepository.delete(photo);
    }

    @Transactional
    public ResponseDTOs.PhotoResponse regenerateQr(String photographerEmail, Long photoId)
            throws WriterException, IOException {
        Photo photo = getPhotoOwnedBy(photoId, photographerEmail);

        byte[] qrBytes = qrCodeService.generateQrCode(photoId);
        Map<String, String> qrData = cloudinaryService.uploadQrCode(qrBytes, photoId);

        photo.setQrCodeUrl(qrData.get("url"));
        photo.setQrCodePublicId(qrData.get("publicId"));

        return ResponseDTOs.PhotoResponse.from(photoRepository.save(photo));
    }

    // =============================================
    // ADMIN ENDPOINTS
    // =============================================

    public Page<ResponseDTOs.PhotoResponse> getAllPhotos(Pageable pageable) {
        return photoRepository.findAll(pageable).map(ResponseDTOs.PhotoResponse::from);
    }

    public Page<ResponseDTOs.PhotoResponse> getPhotosByPhotographer(Long photographerId, Pageable pageable) {
        User photographer = userRepository.findById(photographerId)
                .orElseThrow(() -> new ResourceNotFoundException("Photographer not found"));
        return photoRepository.findByPhotographer(photographer, pageable)
                .map(ResponseDTOs.PhotoResponse::from);
    }

    @Transactional
    public ResponseDTOs.PhotoResponse adminUpdateStatus(Long photoId, String status) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found"));
        photo.setStatus(PhotoStatus.valueOf(status));
        return ResponseDTOs.PhotoResponse.from(photoRepository.save(photo));
    }

    // =============================================
    // HELPERS
    // =============================================

    private Photo getPhotoOwnedBy(Long photoId, String photographerEmail) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found"));
        if (!photo.getPhotographer().getEmail().equals(photographerEmail)) {
            throw new AccessDeniedException("You don't own this photo");
        }
        return photo;
    }
}
