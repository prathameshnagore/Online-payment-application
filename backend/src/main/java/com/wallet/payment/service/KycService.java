package com.wallet.payment.service;

import com.wallet.payment.dto.AdminKycActionRequest;
import com.wallet.payment.dto.KycRequest;
import com.wallet.payment.entity.KycDetail;
import com.wallet.payment.entity.KycStatus;
import com.wallet.payment.entity.User;
import com.wallet.payment.repository.KycDetailRepository;
import com.wallet.payment.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class KycService {

    private final KycDetailRepository kycDetailRepository;
    private final UserRepository userRepository;

    public KycService(KycDetailRepository kycDetailRepository, UserRepository userRepository) {
        this.kycDetailRepository = kycDetailRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public KycDetail submitKyc(User user, KycRequest request) {
        KycDetail kycDetail = kycDetailRepository.findByUser(user)
                .orElse(new KycDetail());

        kycDetail.setUser(user);
        kycDetail.setAadhaarNumber(request.getAadhaarNumber());
        kycDetail.setPanNumber(request.getPanNumber());
        kycDetail.setDocumentUrl(request.getDocumentUrl());
        kycDetail.setSelfieUrl(request.getSelfieUrl());
        kycDetail.setStatus(KycStatus.PENDING);
        kycDetail.setSubmittedAt(LocalDateTime.now());

        user.setKycStatus(KycStatus.PENDING);
        userRepository.save(user);

        return kycDetailRepository.save(kycDetail);
    }

    public KycDetail getKycStatus(User user) {
        return kycDetailRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("KYC details not found for user"));
    }

    public List<KycDetail> getPendingKycRequests() {
        return kycDetailRepository.findByStatus(KycStatus.PENDING);
    }

    public KycDetail getKycDetail(UUID id) {
        return kycDetailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("KYC detail not found"));
    }

    @Transactional
    public KycDetail approveKyc(UUID id, User admin) {
        KycDetail kycDetail = getKycDetail(id);
        kycDetail.setStatus(KycStatus.APPROVED);
        kycDetail.setVerifiedAt(LocalDateTime.now());
        kycDetail.setVerifiedBy(admin);

        User user = kycDetail.getUser();
        user.setKycStatus(KycStatus.APPROVED);
        userRepository.save(user);

        return kycDetailRepository.save(kycDetail);
    }

    @Transactional
    public KycDetail rejectKyc(UUID id, User admin, AdminKycActionRequest request) {
        KycDetail kycDetail = getKycDetail(id);
        kycDetail.setStatus(KycStatus.REJECTED);
        kycDetail.setRejectionReason(request.getRejectionReason());
        kycDetail.setVerifiedAt(LocalDateTime.now());
        kycDetail.setVerifiedBy(admin);

        User user = kycDetail.getUser();
        user.setKycStatus(KycStatus.REJECTED);
        userRepository.save(user);

        return kycDetailRepository.save(kycDetail);
    }
}
