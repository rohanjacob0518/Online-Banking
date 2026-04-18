package com.example.onlineBanking.service;

import java.math.BigDecimal;
import java.util.List;

import com.example.onlineBanking.dto.CreateAccountRequest;
import com.example.onlineBanking.modal.Account;

public interface AccountService {
    Account createAccount(CreateAccountRequest request);
    

    void closeAccount(int accountId);
    
    Account deposit(int accountId, BigDecimal amount);

    Account withdraw(int accountId, BigDecimal amount);

    List<Account> getAllAccounts();
    Account getAccountById(int accountId);
    List<Account> getAccountsByCustomerId(int customerId);
    List<Account> filterAccounts(String type, String status);
    Account freezeAccount(int accountId);
}
