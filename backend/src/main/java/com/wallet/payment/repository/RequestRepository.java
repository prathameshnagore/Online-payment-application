package com.wallet.payment.repository;

import com.wallet.payment.entity.Request;
import com.wallet.payment.entity.RequestStatus;
import com.wallet.payment.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RequestRepository extends JpaRepository<Request, Long> {
    List<Request> findByRequestFrom(User user);

    List<Request> findByRequestTo(User user);

    List<Request> findByRequestToAndStatus(User user, RequestStatus status);
}
