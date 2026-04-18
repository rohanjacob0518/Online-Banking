package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.MoneyTransferRequest;
import com.example.onlineBanking.modal.Account;
import com.example.onlineBanking.modal.Transaction;
import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.repository.AccountRepository;
import com.example.onlineBanking.repository.TransactionRepository;
import com.example.onlineBanking.repository.UserRepository;
import com.example.onlineBanking.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class TransferServiceImpl implements TransferService {
    
    @Autowired
    private AccountRepository accountRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AuditService auditService;
    
    @Override
    @Transactional
    public Transaction processTransfer(MoneyTransferRequest transferRequest) {
    
        validateTransferRequest(transferRequest);
        
    
        Account fromAccount = accountRepository.findByAccountNumber(transferRequest.getFromAccount())
            .orElseThrow(() -> new RuntimeException("Source account not found: " + transferRequest.getFromAccount()));
        
      
        Account toAccount = accountRepository.findByAccountNumber(transferRequest.getToAccount())
            .orElseThrow(() -> new RuntimeException("Destination account not found: " + transferRequest.getToAccount()));
        
       
        if (!"ACTIVE".equals(fromAccount.getStatus().toString())) {
            throw new RuntimeException("Source account is not active");
        }
        if (!"ACTIVE".equals(toAccount.getStatus().toString())) {
            throw new RuntimeException("Destination account is not active");
        }
        
       
        BigDecimal transferAmount = transferRequest.getAmount();
        if (fromAccount.getBalance().compareTo(transferAmount) < 0) {
            throw new RuntimeException("Insufficient balance in source account. Available: " + 
                fromAccount.getBalance() + ", Required: " + transferAmount);
        }
        
  
        if (transferAmount.compareTo(new BigDecimal("50000.00")) > 0) {
            throw new RuntimeException("Transfer amount cannot exceed 50,000");
        }
        
      
        if (transferRequest.getFromAccount().equals(transferRequest.getToAccount())) {
            throw new RuntimeException("Cannot transfer to the same account");
        }
        
        
        try {
            
            fromAccount.setBalance(fromAccount.getBalance().subtract(transferAmount));
            accountRepository.save(fromAccount);
            
           
            toAccount.setBalance(toAccount.getBalance().add(transferAmount));
            accountRepository.save(toAccount);
            
            
            Transaction transferTransaction = new Transaction();
            transferTransaction.setFromAccount(fromAccount);
            transferTransaction.setToAccount(toAccount);
            transferTransaction.setAmount(transferAmount);
            transferTransaction.setTransactionType(Transaction.TransactionType.TRANSFER);
            transferTransaction.setDescription("Transfer from " + fromAccount.getAccountNumber() + " to " + toAccount.getAccountNumber());
            transferTransaction.setStatus(Transaction.TransactionStatus.COMPLETED);
            transferTransaction.setCreatedAt(LocalDateTime.now());
            transferTransaction.setInitiatedBy(fromAccount.getCustomer().getUser());
            
            
            Transaction savedTransaction = transactionRepository.save(transferTransaction);
            
           
            User senderUser = fromAccount.getCustomer().getUser();
            auditService.logActivity(senderUser, "FUND_TRANSFER", "transactions", savedTransaction.getTransactionId());
            
          
            return savedTransaction;
            
        } catch (Exception e) {
            throw new RuntimeException("Transfer failed: " + e.getMessage());
        }
    }
    
    private void validateTransferRequest(MoneyTransferRequest transferRequest) {
        if (transferRequest.getFromAccount() == null || transferRequest.getFromAccount().trim().isEmpty()) {
            throw new RuntimeException("Source account number is required");
        }
        if (transferRequest.getToAccount() == null || transferRequest.getToAccount().trim().isEmpty()) {
            throw new RuntimeException("Destination account number is required");
        }
        if (transferRequest.getAmount() == null || transferRequest.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Transfer amount must be greater than 0");
        }
        if (transferRequest.getTransactionType() == null || !"TRANSFER".equals(transferRequest.getTransactionType())) {
            throw new RuntimeException("Transaction type must be TRANSFER");
        }
    }
}
