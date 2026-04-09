package com.wallet.payment.repository;

import com.wallet.payment.entity.LinkedBankAccount;
import com.wallet.payment.entity.BankStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LinkedBankAccountRepository extends JpaRepository<LinkedBankAccount, Long> {
    List<LinkedBankAccount> findByStatus(BankStatus status);

    List<LinkedBankAccount> findByUserId(Long userId);
}
