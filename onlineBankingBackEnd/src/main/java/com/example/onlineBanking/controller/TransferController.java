package com.example.onlineBanking.controller;

import com.example.onlineBanking.dto.MoneyTransferRequest;
import com.example.onlineBanking.modal.Transaction;
import com.example.onlineBanking.service.TransferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/transfer")
public class TransferController {
    
    @Autowired
    private TransferService transferService;
    
    @PostMapping
    public ResponseEntity<?> processTransfer(@Valid @RequestBody MoneyTransferRequest transferRequest) {
        try {
            Transaction transaction = transferService.processTransfer(transferRequest);
            return ResponseEntity.ok(transaction);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Transfer failed: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("An unexpected error occurred: " + e.getMessage());
        }
    }
}
