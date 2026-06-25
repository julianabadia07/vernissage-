package com.galeria.repository;

import com.galeria.entity.Photo;
import com.galeria.entity.User;
import com.galeria.enums.PhotoStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PhotoRepository extends JpaRepository<Photo, Long> {

    // Get all photos from a photographer (public portfolio)
    List<Photo> findByPhotographerAndStatusOrderByCreatedAtDesc(User photographer, PhotoStatus status);

    // Get all active photos for a photographer
    List<Photo> findByPhotographerAndStatusNot(User photographer, PhotoStatus status);

    // Paginated for admin
    Page<Photo> findByPhotographer(User photographer, Pageable pageable);

    // All active photos for public gallery
    Page<Photo> findByStatus(PhotoStatus status, Pageable pageable);

    // Count by photographer
    long countByPhotographer(User photographer);

    // Increment scan count
    @Modifying
    @Query("UPDATE Photo p SET p.scanCount = p.scanCount + 1 WHERE p.id = :id")
    void incrementScanCount(Long id);

    // Featured photos
    List<Photo> findByFeaturedTrueAndStatus(PhotoStatus status);
}
