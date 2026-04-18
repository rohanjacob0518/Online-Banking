package com.example.onlineBanking.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class MoneyTransferRequest {
    
    @NotBlank(message = "From account number is required")
    @Pattern(regexp = "^[0-9]{12}$", message = "From account number must be exactly 12 digits")
    private String fromAccount;
    
    @NotBlank(message = "To account number is required")
    @Pattern(regexp = "^[0-9]{12}$", message = "To account number must be exactly 12 digits")
    private String toAccount;
    
    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    @DecimalMax(value = "50000.00", message = "Amount cannot exceed 50,000")
    private BigDecimal amount;
    
    @NotBlank(message = "Transaction type is required")
    @Pattern(regexp = "TRANSFER", message = "Transaction type must be TRANSFER")
    private String transactionType;
    
    @Size(max = 200, message = "Description cannot exceed 200 characters")
    private String description;
    
    
    public MoneyTransferRequest() {}
    
    
    public MoneyTransferRequest(String fromAccount, String toAccount, BigDecimal amount, String transactionType, String description) {
        this.fromAccount = fromAccount;
        this.toAccount = toAccount;
        this.amount = amount;
        this.transactionType = transactionType;
        this.description = description;
    }
    
 
    public String getFromAccount() {
        return fromAccount;
    }
    
    public void setFromAccount(String fromAccount) {
        this.fromAccount = fromAccount;
    }
    
    public String getToAccount() {
        return toAccount;
    }
    
    public void setToAccount(String toAccount) {
        this.toAccount = toAccount;
    }
    
    public BigDecimal getAmount() {
        return amount;
    }
    
    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
    
    public String getTransactionType() {
        return transactionType;
    }
    
    public void setTransactionType(String transactionType) {
        this.transactionType = transactionType;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
}