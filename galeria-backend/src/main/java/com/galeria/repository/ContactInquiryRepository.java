package com.galeria.repository;

import com.galeria.entity.ContactInquiry;
import com.galeria.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContactInquiryRepository extends JpaRepository<ContactInquiry, Long> {
    List<ContactInquiry> findByPhotographerOrderByCreatedAtDesc(User photographer);
    List<ContactInquiry> findByPhotographerAndStatus(User photographer, String status);
    long countByPhotographerAndStatus(User photographer, String status);
}
