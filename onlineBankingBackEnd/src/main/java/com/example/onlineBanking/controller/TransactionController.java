package com.example.onlineBanking.controller;

import com.example.onlineBanking.dto.TransactionDTO;
import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.Transaction;
import com.example.onlineBanking.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    /**
     * Get all transactions
     */
    @GetMapping
    public ResponseEntity<List<Transaction>> getAllTransactions() {
        List<Transaction> transactions = transactionService.getAllTransactions();
        return ResponseEntity.ok(transactions);
    }

    /**
     * Get transactions by account ID
     */
    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<Transaction>> getTransactionsByAccountId(@PathVariable int accountId) {
        List<Transaction> transactions = transactionService.getTransactionsByAccountId(accountId);
        return ResponseEntity.ok(transactions);
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> createDeposit(@RequestBody Map<String, Object> request) {
        try {
            Integer accountId = (Integer) request.get("accountId");
            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            String description = (String) request.get("description");
            
            if (accountId == null || amount == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Account ID and amount are required"));
            }
            
            Transaction transaction = transactionService.createDeposit(accountId, amount, description);
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/withdrawal")
    public ResponseEntity<?> createWithdrawal(@RequestBody Map<String, Object> request) {
        try {
            Integer accountId = (Integer) request.get("accountId");
            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            String description = (String) request.get("description");
            
            if (accountId == null || amount == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Account ID and amount are required"));
            }
            
            Transaction transaction = transactionService.createWithdrawal(accountId, amount, description);
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }
    
//    Transaction Log
    @GetMapping("/customers/{customerId}/transactions")
    public ResponseEntity<?> getTransactionHistory(
            @PathVariable int customerId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) BigDecimal minAmount,
            @RequestParam(required = false) BigDecimal maxAmount) {
        try {
            List<TransactionDTO> history = transactionService.getTransactionHistory(customerId, startDate, endDate, minAmount, maxAmount);
            // AC 3: Provide success response
            return ResponseEntity.ok(history);
        } catch (ResourceNotFoundException e) {
            // AC 3: Provide error response
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        }
    }
}