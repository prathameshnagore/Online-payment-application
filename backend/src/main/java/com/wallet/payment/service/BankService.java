package com.wallet.payment.service;

import com.wallet.payment.dto.BankAccountDto;
import com.wallet.payment.dto.BankAccountRequest;
import com.wallet.payment.dto.WithdrawRequest;
import com.wallet.payment.entity.*;
import com.wallet.payment.repository.LinkedBankAccountRepository;
import com.wallet.payment.repository.TransactionRepository;
import com.wallet.payment.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BankService {

        private final LinkedBankAccountRepository bankAccountRepository;
        private final UserRepository userRepository;
        private final TransactionRepository transactionRepository;

        public BankService(LinkedBankAccountRepository bankAccountRepository, UserRepository userRepository,
                        TransactionRepository transactionRepository) {
                this.bankAccountRepository = bankAccountRepository;
                this.userRepository = userRepository;
                this.transactionRepository = transactionRepository;
        }

        @Transactional
        public BankAccountDto linkBankAccount(String uniqueUserId, BankAccountRequest request) {
                User user = userRepository.findByUniqueUserId(uniqueUserId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                LinkedBankAccount account = new LinkedBankAccount(
                                user,
                                request.getAccountNumber(),
                                request.getIfscCode(),
                                request.getBankName());
                // Initial status is PENDING
                account.setStatus(BankStatus.PENDING);
                account.setVerified(false);

                LinkedBankAccount savedAccount = bankAccountRepository.save(account);

                return new BankAccountDto(
                                savedAccount.getId(),
                                savedAccount.getAccountNumber(),
                                savedAccount.getIfscCode(),
                                savedAccount.getBankName(),
                                savedAccount.getStatus() == BankStatus.APPROVED,
                                savedAccount.getStatus() != null ? savedAccount.getStatus().name()
                                                : BankStatus.PENDING.name(),
                                savedAccount.getRejectionReason());
        }

        public List<LinkedBankAccount> getPendingBankAccounts() {
                return bankAccountRepository.findByStatus(BankStatus.PENDING);
        }

        public List<LinkedBankAccount> getAllBankAccounts() {
                return bankAccountRepository.findAll();
        }

        @Transactional
        public LinkedBankAccount approveBankAccount(Long id) {
                LinkedBankAccount account = bankAccountRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Bank account not found"));
                account.setStatus(BankStatus.APPROVED);
                account.setVerified(true);
                account.setRejectionReason(null);
                return bankAccountRepository.save(account);
        }

        @Transactional
        public LinkedBankAccount rejectBankAccount(Long id, String reason) {
                LinkedBankAccount account = bankAccountRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Bank account not found"));
                account.setStatus(BankStatus.REJECTED);
                account.setVerified(false);
                account.setRejectionReason(reason);
                return bankAccountRepository.save(account);
        }

        public List<BankAccountDto> getLinkedAccounts(String uniqueUserId) {
                User user = userRepository.findByUniqueUserId(uniqueUserId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                return bankAccountRepository.findByUserId(user.getId()).stream()
                                .map(account -> new BankAccountDto(
                                                account.getId(),
                                                account.getAccountNumber(),
                                                account.getIfscCode(),
                                                account.getBankName(),
                                                account.getStatus() == BankStatus.APPROVED,
                                                account.getStatus() != null ? account.getStatus().name()
                                                                : BankStatus.PENDING.name(),
                                                account.getRejectionReason()))
                                .collect(Collectors.toList());
        }

        @Transactional
        public void withdrawToBank(String uniqueUserId, WithdrawRequest request) {
                User user = userRepository.findByUniqueUserId(uniqueUserId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                if (!user.getTransactionPin().equals(request.getTransactionPin())) {
                        throw new RuntimeException("Invalid Transaction PIN");
                }

                if (user.getBalance().compareTo(request.getAmount()) < 0) {
                        throw new RuntimeException("Insufficient balance");
                }

                LinkedBankAccount bankAccount = bankAccountRepository.findById(request.getBankAccountId())
                                .orElseThrow(() -> new RuntimeException("Bank account not found"));

                if (!bankAccount.getUser().getId().equals(user.getId())) {
                        throw new RuntimeException("Bank account does not belong to this user");
                }

                // Deduct from wallet
                user.setBalance(user.getBalance().subtract(request.getAmount()));
                userRepository.save(user);

                // Record transaction
                Transaction transaction = new Transaction();
                transaction.setAmount(request.getAmount());
                transaction.setType(TransactionType.WITHDRAWAL);
                transaction.setSender(user);
                transaction.setReceiver(null);
                transaction.setDescription("Withdrawal to " + bankAccount.getBankName() + " ending in " +
                                bankAccount.getAccountNumber()
                                                .substring(Math.max(0, bankAccount.getAccountNumber().length() - 4)));
                transaction.setStatus(TransactionStatus.SUCCESS);
                transaction.setTimestamp(java.time.LocalDateTime.now());

                transactionRepository.save(transaction);
        }
}
