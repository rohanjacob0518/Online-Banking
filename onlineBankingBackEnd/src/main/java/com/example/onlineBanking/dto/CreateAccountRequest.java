package com.example.onlineBanking.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.NotBlank;

public class CreateAccountRequest {

    @NotNull(message = "Customer ID is required")
    private Integer customerId;

    @NotBlank(message = "Account type is required")
    @Pattern(regexp = "SAVINGS|CURRENT|FIXED_DEPOSIT", message = "Account type must be SAVINGS, CURRENT, or FIXED_DEPOSIT")
    private String accountType;

    @NotNull(message = "Initial deposit is required")
    private Double balance;

   
    public CreateAccountRequest() {}

    
    public CreateAccountRequest(Integer customerId, String accountType, Double balance) {
        this.customerId = customerId;
        this.accountType = accountType;
        this.balance = balance;
    }

    
    public Integer getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Integer customerId) {
        this.customerId = customerId;
    }

    public String getAccountType() {
        return accountType;
    }

    public void setAccountType(String accountType) {
        this.accountType = accountType;
    }

    public Double getBalance() {
        return balance;
    }

    public void setBalance(Double balance) {
        this.balance = balance;
    }

    @Override
    public String toString() {
        return "CreateAccountRequest{" +
                "customerId=" + customerId +
                ", accountType='" + accountType + '\'' +
                ", balance=" + balance +
                '}';
    }
}
