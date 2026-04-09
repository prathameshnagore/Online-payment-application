package com.wallet.payment.repository;

import com.wallet.payment.entity.KycDetail;
import com.wallet.payment.entity.KycStatus;
import com.wallet.payment.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface KycDetailRepository extends JpaRepository<KycDetail, UUID> {
    Optional<KycDetail> findByUser(User user);

    List<KycDetail> findByStatus(KycStatus status);
}
