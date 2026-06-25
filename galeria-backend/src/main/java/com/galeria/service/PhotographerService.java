package com.galeria.service;

import com.galeria.dto.response.ResponseDTOs;
import com.galeria.entity.User;
import com.galeria.enums.Role;
import com.galeria.exception.ResourceNotFoundException;
import com.galeria.repository.PhotoRepository;
import com.galeria.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PhotographerService {

    private final UserRepository userRepository;
    private final PhotoRepository photoRepository;
    private final CloudinaryService cloudinaryService;

    public ResponseDTOs.PhotographerResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        long photoCount = photoRepository.countByPhotographer(user);
        return ResponseDTOs.PhotographerResponse.from(user, photoCount);
    }

    @Transactional
    public ResponseDTOs.PhotographerResponse updateProfile(String email, Map<String, String> updates) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (updates.containsKey("name")) user.setName(updates.get("name"));
        if (updates.containsKey("bio")) user.setBio(updates.get("bio"));
        if (updates.containsKey("phone")) user.setPhone(updates.get("phone"));
        if (updates.containsKey("whatsapp")) user.setWhatsapp(updates.get("whatsapp"));
        if (updates.containsKey("instagram")) user.setInstagram(updates.get("instagram"));
        if (updates.containsKey("website")) user.setWebsite(updates.get("website"));

        userRepository.save(user);
        long photoCount = photoRepository.countByPhotographer(user);
        return ResponseDTOs.PhotographerResponse.from(user, photoCount);
    }

    @Transactional
    public ResponseDTOs.PhotographerResponse uploadProfileImage(String email, MultipartFile file)
            throws IOException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Delete old image if exists
        if (user.getProfileImagePublicId() != null) {
            cloudinaryService.deleteImage(user.getProfileImagePublicId());
        }

        Map<String, String> imageData = cloudinaryService.uploadProfileImage(file, user.getId());
        user.setProfileImageUrl(imageData.get("url"));
        user.setProfileImagePublicId(imageData.get("publicId"));
        userRepository.save(user);

        long photoCount = photoRepository.countByPhotographer(user);
        return ResponseDTOs.PhotographerResponse.from(user, photoCount);
    }

    // Admin: list all photographers
    public List<ResponseDTOs.PhotographerResponse> getAllPhotographers() {
        return userRepository.findByRole(Role.PHOTOGRAPHER).stream()
                .map(u -> ResponseDTOs.PhotographerResponse.from(u, photoRepository.countByPhotographer(u)))
                .collect(Collectors.toList());
    }

    // Admin: toggle active status
    @Transactional
    public ResponseDTOs.PhotographerResponse toggleActive(Long photographerId) {
        User user = userRepository.findById(photographerId)
                .orElseThrow(() -> new ResourceNotFoundException("Photographer not found"));
        user.setActive(!user.isActive());
        userRepository.save(user);
        long photoCount = photoRepository.countByPhotographer(user);
        return ResponseDTOs.PhotographerResponse.from(user, photoCount);
    }
}
