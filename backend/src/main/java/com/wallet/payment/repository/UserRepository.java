package com.wallet.payment.repository;

import com.wallet.payment.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Optional<User> findByUniqueUserId(String uniqueUserId);

    boolean existsByEmail(String email);

    boolean existsByUniqueUserId(String uniqueUserId);

    java.util.List<User> findByPhoneIn(java.util.List<String> phoneNumbers);
}
