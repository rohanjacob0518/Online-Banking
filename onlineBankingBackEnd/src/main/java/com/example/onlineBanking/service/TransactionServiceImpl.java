package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.TransactionDTO;
import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.Account;
import com.example.onlineBanking.modal.Transaction;
import com.example.onlineBanking.repository.AccountRepository;
import com.example.onlineBanking.repository.CustomerRepository;
import com.example.onlineBanking.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionServiceImpl implements TransactionService {

    @Autowired
    private AccountRepository accountRepository;
    @Autowired
    private TransactionRepository transactionRepository;
    @Autowired
    private AuditService auditService;
    @Autowired
    private CustomerRepository customerRepository;

    @Override
    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    @Override
    public List<Transaction> getAllTransactionsForEmployee() {
       
        return transactionRepository.findAllWithAccountsAndCustomersOrderByCreatedAtDesc();
    }

    @Override
    public List<Transaction> getTransactionsByAccountId(int accountId) {
        return transactionRepository.findByFromAccountAccountIdOrToAccountAccountId(accountId, accountId);
    }

    @Override
    public Transaction createDeposit(int accountId, BigDecimal amount, String description) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));

        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new IllegalStateException("Account is not active.");
        }

        
        account.setBalance(account.getBalance().add(amount));
        Account savedAccount = accountRepository.save(account);

       
        Transaction transaction = new Transaction();
        transaction.setToAccount(savedAccount);
        transaction.setAmount(amount);
        transaction.setTransactionType(Transaction.TransactionType.DEPOSIT);
        transaction.setStatus(Transaction.TransactionStatus.COMPLETED);
        transaction.setCreatedAt(LocalDateTime.now());
        transaction.setInitiatedBy(savedAccount.getCustomer().getUser());
        transaction.setDescription(description);

        Transaction savedTransaction = transactionRepository.save(transaction);

       
        auditService.logActivity(savedAccount.getCustomer().getUser(), "DEPOSIT", "transactions", savedTransaction.getTransactionId());

        return savedTransaction;
    }

    @Override
    public Transaction createWithdrawal(int accountId, BigDecimal amount, String description) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));

        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new IllegalStateException("Account is not active.");
        }

        
        BigDecimal newBalance = account.getBalance().subtract(amount);
        if (newBalance.compareTo(account.getMinBalance()) < 0) {
            throw new IllegalStateException("Withdrawal failed: Insufficient funds.");
        }

    
        account.setBalance(newBalance);
        Account savedAccount = accountRepository.save(account);

    
        Transaction transaction = new Transaction();
        transaction.setFromAccount(savedAccount);
        transaction.setAmount(amount);
        transaction.setTransactionType(Transaction.TransactionType.WITHDRAWAL);
        transaction.setStatus(Transaction.TransactionStatus.COMPLETED);
        transaction.setCreatedAt(LocalDateTime.now());
        transaction.setInitiatedBy(savedAccount.getCustomer().getUser());
        transaction.setDescription(description);

        Transaction savedTransaction = transactionRepository.save(transaction);

       
        auditService.logActivity(savedAccount.getCustomer().getUser(), "WITHDRAWAL", "transactions", savedTransaction.getTransactionId());

        return savedTransaction;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TransactionDTO> getTransactionHistory(int customerId, LocalDate startDate, LocalDate endDate, BigDecimal minAmount, BigDecimal maxAmount) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer not found with ID: " + customerId);
        }

        Specification<Transaction> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Transaction, Account> fromAccountJoin = root.join("fromAccount", jakarta.persistence.criteria.JoinType.LEFT);
            Join<Transaction, Account> toAccountJoin = root.join("toAccount", jakarta.persistence.criteria.JoinType.LEFT);
            predicates.add(cb.or(
                cb.equal(fromAccountJoin.get("customer").get("customerId"), customerId),
                cb.equal(toAccountJoin.get("customer").get("customerId"), customerId)
            ));

            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), startDate.atStartOfDay()));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), endDate.atTime(LocalTime.MAX)));
            }
            if (minAmount != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("amount"), minAmount));
            }
            if (maxAmount != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("amount"), maxAmount));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        List<Transaction> transactions = transactionRepository.findAll(spec, sort);
        return transactions.stream().map(TransactionDTO::new).collect(Collectors.toList());
    }
}