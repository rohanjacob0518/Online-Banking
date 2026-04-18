package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.MoneyTransferRequest;
import com.example.onlineBanking.modal.Transaction;

public interface TransferService {
    
    /**
     * Process a money transfer between two accounts
     * @param transferRequest The transfer request containing account numbers and amount
     * @return The created transaction record
     * @throws RuntimeException if transfer fails due to insufficient balance or other issues
     */
    Transaction processTransfer(MoneyTransferRequest transferRequest);
}
