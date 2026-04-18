package com.example.onlineBanking.dto;

import com.example.onlineBanking.modal.Transaction;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionDTO {

    private int transactionId;
    private Integer fromAccountId;
    private Integer toAccountId;
    private BigDecimal amount;
    private String transactionType;
    private String description;
    private LocalDateTime createdAt;

    
    public TransactionDTO(Transaction transaction) {
        this.transactionId = transaction.getTransactionId();
        this.fromAccountId = (transaction.getFromAccount() != null) ? transaction.getFromAccount().getAccountId() : null;
        this.toAccountId = (transaction.getToAccount() != null) ? transaction.getToAccount().getAccountId() : null;
        this.amount = transaction.getAmount();
        this.transactionType = transaction.getTransactionType().toString();
        this.description = transaction.getDescription();
        this.createdAt = transaction.getCreatedAt();
    }

   
    public int getTransactionId() { return transactionId; }
    public void setTransactionId(int transactionId) { this.transactionId = transactionId; }
    public Integer getFromAccountId() { return fromAccountId; }
    public void setFromAccountId(Integer fromAccountId) { this.fromAccountId = fromAccountId; }
    public Integer getToAccountId() { return toAccountId; }
    public void setToAccountId(Integer toAccountId) { this.toAccountId = toAccountId; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getTransactionType() { return transactionType; }
    public void setTransactionType(String transactionType) { this.transactionType = transactionType; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}