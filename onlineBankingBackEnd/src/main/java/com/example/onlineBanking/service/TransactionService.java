package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.TransactionDTO;
import com.example.onlineBanking.modal.Transaction;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface TransactionService {
    List<TransactionDTO> getTransactionHistory(int customerId, LocalDate startDate, LocalDate endDate, BigDecimal minAmount, BigDecimal maxAmount);

    List<Transaction> getAllTransactions();
    List<Transaction> getAllTransactionsForEmployee();
    List<Transaction> getTransactionsByAccountId(int accountId);
    Transaction createDeposit(int accountId, BigDecimal amount, String description);
    Transaction createWithdrawal(int accountId, BigDecimal amount, String description);
}