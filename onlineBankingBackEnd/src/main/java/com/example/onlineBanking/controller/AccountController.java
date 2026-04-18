package com.example.onlineBanking.controller;

import com.example.onlineBanking.dto.CreateAccountRequest;
import com.example.onlineBanking.dto.TransactionAmountRequest;
import com.example.onlineBanking.dto.UpdateAccountStatusRequest;
import com.example.onlineBanking.dto.FreezeAccountRequest;
import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.Account;
import com.example.onlineBanking.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:4200")
public class AccountController {

    @Autowired
    private AccountService accountService;

    /**
     * Get all accounts
     */
    @GetMapping
    public ResponseEntity<List<Account>> getAllAccounts() {
        System.out.println("API called: getAllAccounts");
        List<Account> accounts = accountService.getAllAccounts();
        System.out.println("Total accounts in database: " + accounts.size());
        if (!accounts.isEmpty()) {
            System.out.println("Sample account: " + accounts.get(0));
        }
        return ResponseEntity.ok(accounts);
    }

    /**
     * Get account by ID
     */
    @GetMapping("/{accountId}")
    public ResponseEntity<Account> getAccountById(@PathVariable int accountId) {
        try {
            Account account = accountService.getAccountById(accountId);
            return ResponseEntity.ok(account);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get accounts by customer ID
     */
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Account>> getAccountsByCustomerId(@PathVariable int customerId) {
        System.out.println("API called: getAccountsByCustomerId for customer: " + customerId);
        List<Account> accounts = accountService.getAccountsByCustomerId(customerId);
        System.out.println("Found " + accounts.size() + " accounts for customer " + customerId);
        if (!accounts.isEmpty()) {
            System.out.println("First account: " + accounts.get(0));
        }
        return ResponseEntity.ok(accounts);
    }

    /**
     * Filter accounts by type and status
     */
    @GetMapping("/filter")
    public ResponseEntity<List<Account>> filterAccounts(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status) {
        List<Account> accounts = accountService.filterAccounts(type, status);
        return ResponseEntity.ok(accounts);
    }

    @PostMapping
    public ResponseEntity<?> createAccount(@Valid @RequestBody CreateAccountRequest request) {
        System.out.println("Received create account request: " + request);
        System.out.println("Customer ID: " + request.getCustomerId());
        System.out.println("Account Type: " + request.getAccountType());
        System.out.println("Balance: " + request.getBalance());
        
        try {
            Account newAccount = accountService.createAccount(request);
            return new ResponseEntity<>(newAccount, HttpStatus.CREATED);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }
    
    
    @PatchMapping("/{accountId}/status")
    public ResponseEntity<?> closeAccount(@PathVariable int accountId, @Valid @RequestBody UpdateAccountStatusRequest request) {
        try {
            accountService.closeAccount(accountId);
            String successMessage = "Account with ID " + accountId + " has been successfully closed.";
            return ResponseEntity.ok(Map.of("message", successMessage));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }
    
    @PostMapping("/{accountId}/deposit")
    public ResponseEntity<?> deposit(@PathVariable int accountId, @Valid @RequestBody TransactionAmountRequest request) {
        try {
            Account updatedAccount = accountService.deposit(accountId, request.getAmount());
            return ResponseEntity.ok(Map.of(
                    "message", "Deposit successful.",
                    "newBalance", updatedAccount.getBalance()
            ));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{accountId}/withdraw")
    public ResponseEntity<?> withdraw(@PathVariable int accountId, @Valid @RequestBody TransactionAmountRequest request) {
        try {
            Account updatedAccount = accountService.withdraw(accountId, request.getAmount());
            return ResponseEntity.ok(Map.of(
                    "message", "Withdrawal successful.",
                    "newBalance", updatedAccount.getBalance()
            ));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Freeze account
     */
    @PostMapping("/{accountId}/freeze")
    public ResponseEntity<?> freezeAccount(@PathVariable int accountId, @Valid @RequestBody FreezeAccountRequest request) {
        try {
            Account frozenAccount = accountService.freezeAccount(accountId);
            return ResponseEntity.ok(Map.of(
                    "message", "Account frozen successfully.",
                    "accountId", frozenAccount.getAccountId(),
                    "status", frozenAccount.getStatus(),
                    "balance", frozenAccount.getBalance()
            ));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }
}

