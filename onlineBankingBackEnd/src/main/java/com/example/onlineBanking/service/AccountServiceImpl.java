package com.example.onlineBanking.service;

import com.example.onlineBanking.dto.CreateAccountRequest;
import com.example.onlineBanking.exception.ResourceNotFoundException;
import com.example.onlineBanking.modal.*;
import com.example.onlineBanking.repository.AccountRepository;
import com.example.onlineBanking.repository.AuditLogRepository;
import com.example.onlineBanking.repository.CustomerRepository;
import com.example.onlineBanking.repository.TransactionRepository;
import com.example.onlineBanking.repository.UserRepository;
import com.example.onlineBanking.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AccountServiceImpl implements AccountService {

    @Autowired
    private AccountRepository accountRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private AuditLogRepository auditLogRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private AuditService auditService;

    @Override
    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    @Override
    public Account getAccountById(int accountId) {
        return accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));
    }

    @Override
    public List<Account> getAccountsByCustomerId(int customerId) {
        return accountRepository.findByCustomerCustomerId(customerId);
    }

    @Override
    public List<Account> filterAccounts(String type, String status) {
        List<Account> allAccounts = accountRepository.findAll();
        
        if (type != null && !type.isEmpty()) {
            try {
                Account.AccountType accountType = Account.AccountType.valueOf(type.toUpperCase());
                allAccounts = allAccounts.stream()
                        .filter(account -> account.getAccountType() == accountType)
                        .collect(java.util.stream.Collectors.toList());
            } catch (IllegalArgumentException e) {
                
                return java.util.Collections.emptyList();
            }
        }
        
        if (status != null && !status.isEmpty()) {
            try {
                Account.AccountStatus accountStatus = Account.AccountStatus.valueOf(status.toUpperCase());
                allAccounts = allAccounts.stream()
                        .filter(account -> account.getStatus() == accountStatus)
                        .collect(java.util.stream.Collectors.toList());
            } catch (IllegalArgumentException e) {
                
                return java.util.Collections.emptyList();
            }
        }
        
        return allAccounts;
    }

    @Override
    @Transactional
    public Account createAccount(CreateAccountRequest request) {
        
    	System.out.println("Inside create account");
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + request.getCustomerId()));

        Account account = new Account();
        account.setCustomer(customer);
        account.setStatus(Account.AccountStatus.ACTIVE);
        
        
        account.setOpeningDate(LocalDateTime.now());

      
        if (request.getAccountType() == null || request.getAccountType().trim().isEmpty()) {
            throw new IllegalArgumentException("Account type is required");
        }

        Account.AccountType accountType;
        try {
            accountType = Account.AccountType.valueOf(request.getAccountType().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid account type: '" + request.getAccountType() + "'. Must be SAVINGS, CURRENT, or FIXED_DEPOSIT.");
        }

       
        BigDecimal minBalance = BigDecimal.ZERO;
        if (accountType == Account.AccountType.SAVINGS) {
            minBalance = new BigDecimal("500.00");
        } else if (accountType == Account.AccountType.CURRENT) {
            minBalance = new BigDecimal("5000.00");
        } else if (accountType == Account.AccountType.FIXED_DEPOSIT) {
            minBalance = new BigDecimal("10000.00");
        } else {
            throw new IllegalArgumentException("Invalid account type: '" + request.getAccountType() + "'. Must be SAVINGS, CURRENT, or FIXED_DEPOSIT.");
        }

        
        BigDecimal initialDeposit = new BigDecimal(request.getBalance());
        if (initialDeposit.compareTo(minBalance) < 0) {
            throw new IllegalArgumentException("Initial deposit must be at least " + minBalance + " for " + accountType + " account.");
        }

        account.setAccountType(accountType);
        account.setBalance(initialDeposit);
        account.setMinBalance(minBalance);
        
        
        String accountNumber = generateUniqueAccountNumber();
        account.setAccountNumber(accountNumber);

      
        Account savedAccount = accountRepository.save(account);

       
        User employee = userRepository.findAll().stream()
                .filter(u -> u.getRole().getRoleName().equals("Employee"))
                .findFirst()
                .orElse(customer.getUser());
        logActivity(employee, "CREATE", "accounts", savedAccount.getAccountId());
        
      
        auditService.logActivity(employee, "CREATE", "accounts", savedAccount.getAccountId());

        return savedAccount;
    }

    

    
    @Override
    @Transactional
    public void closeAccount(int accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));

        if (account.getStatus() == Account.AccountStatus.INACTIVE) {
            throw new IllegalStateException("Account is already closed.");
        }

        
        if (account.getBalance().compareTo(BigDecimal.ZERO) != 0) {
            throw new IllegalStateException("Account closure failed: Account balance must be zero.");
        }

        
        if (transactionRepository.hasPendingTransactions(accountId)) {
            throw new IllegalStateException("Account closure failed: There are pending transactions.");
        }

        
        account.setStatus(Account.AccountStatus.INACTIVE);
        accountRepository.save(account);

       
        User actor = findActor(account.getCustomer().getUser());
        logActivity(actor, "CLOSE", "accounts", accountId);
        
        
        auditService.logActivity(actor, "CLOSE", "accounts", accountId);
    }

    private User findActor(User fallbackUser) {
        
        return userRepository.findAll().stream()
                .filter(u -> u.getRole().getRoleName().equals("Employee"))
                .findFirst()
                .orElse(fallbackUser);
    }
    
    @Override
    @Transactional
    public Account deposit(int accountId, BigDecimal amount) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));

        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new IllegalStateException("Account is not active.");
        }

       
        account.setBalance(account.getBalance().add(amount));
        Account savedAccount = accountRepository.save(account);

       
        User actor = findActor(account.getCustomer().getUser());
        logActivity(actor, "DEPOSIT", "accounts", accountId);
        
        
        auditService.logActivity(actor, "DEPOSIT", "accounts", accountId);
        
        createTransactionRecord(null, savedAccount, amount, Transaction.TransactionType.DEPOSIT, actor);

        return savedAccount;
    }

    @Override
    @Transactional
    public Account withdraw(int accountId, BigDecimal amount) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));

        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new IllegalStateException("Account is not active.");
        }

       
        BigDecimal newBalance = account.getBalance().subtract(amount);
        if (newBalance.compareTo(account.getMinBalance()) < 0) {
            throw new IllegalStateException("Withdrawal failed: Insufficient funds.");
        }

        
        account.setBalance(newBalance);
        Account savedAccount = accountRepository.save(account);
        
       
        User actor = findActor(account.getCustomer().getUser());
        logActivity(actor, "WITHDRAWAL", "accounts", accountId);
        
        
        auditService.logActivity(actor, "WITHDRAWAL", "accounts", accountId);
        
        createTransactionRecord(savedAccount, null, amount, Transaction.TransactionType.WITHDRAWAL, actor);

        return savedAccount;
    }
    
   
    private void createTransactionRecord(Account fromAccount, Account toAccount, BigDecimal amount, Transaction.TransactionType type, User initiatedBy) {
        Transaction transaction = new Transaction();
        transaction.setFromAccount(fromAccount);
        transaction.setToAccount(toAccount);
        transaction.setAmount(amount);
        transaction.setTransactionType(type);
        transaction.setStatus(Transaction.TransactionStatus.COMPLETED);
        transaction.setCreatedAt(LocalDateTime.now());
        transaction.setInitiatedBy(initiatedBy);
        transactionRepository.save(transaction);
    }
    
    private void logActivity(User user, String action, String tableName, int recordId) {
        AuditLog log = new AuditLog();
        log.setUser(user);
        log.setAction(action);
        log.setTableName(tableName);
        log.setRecordId(recordId);
        
       
        String modifiedBy = getModifiedByText(user);
        log.setModifiedBy(modifiedBy);
        
        log.setTimestamp(LocalDateTime.now());
        auditLogRepository.save(log);
    }
    
    /**
     * Helper method to format the modifiedBy text based on user role
     * @param user The user who made the modification
     * @return Formatted string like "Modified by Admin" or "Modified by Employee"
     */
    private String getModifiedByText(User user) {
        if (user == null || user.getRole() == null) {
            return "Unknown User";
        }
        
        String roleName = user.getRole().getRoleName();
        if ("ADMIN".equalsIgnoreCase(roleName)) {
            return "Modified by Admin";
        } else if ("EMPLOYEE".equalsIgnoreCase(roleName)) {
            return "Modified by Employee";
        } else if ("CUSTOMER".equalsIgnoreCase(roleName)) {
            return "Modified by Customer";
        } else {
            return "Modified by " + user.getUsername();
        }
    }
    
    @Override
    @Transactional
    public Account freezeAccount(int accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));

       
        if (account.getStatus() == Account.AccountStatus.FROZEN) {
            throw new IllegalStateException("Account is already frozen.");
        }

       
        if (account.getStatus() == Account.AccountStatus.INACTIVE) {
            throw new IllegalStateException("Cannot freeze an inactive account.");
        }

        
        if (account.getBalance().compareTo(BigDecimal.ZERO) != 0) {
            throw new IllegalStateException("Cannot freeze account: Balance must be zero. Current balance: " + account.getBalance());
        }

      
        account.setStatus(Account.AccountStatus.FROZEN);
        Account savedAccount = accountRepository.save(account);
        
       
        User actor = findActor(account.getCustomer().getUser());
        logActivity(actor, "FREEZE_ACCOUNT", "accounts", accountId);
        
        
        auditService.logActivity(actor, "FREEZE_ACCOUNT", "accounts", accountId);
        
        return savedAccount;
    }

    /**
     * Generates a unique 12-digit account number
     * Format: 2-digit bank code + 2-digit branch code + 8-digit sequential number
     */
    private String generateUniqueAccountNumber() {
        String accountNumber;
        boolean isUnique = false;
        int attempts = 0;
        final int MAX_ATTEMPTS = 20; 
        
        do {
            attempts++;
            if (attempts > MAX_ATTEMPTS) {
               
                long timestamp = System.currentTimeMillis();
                return "12" + String.format("%010d", timestamp % 10000000000L);
            }
            
            
            String bankCode = "12"; 
            String branchCode = "01";
            
           
            long timestamp = System.currentTimeMillis() % 100000000; 
            int random = (int)(Math.random() * 100000); 
            String sequentialNumber = String.format("%08d", (timestamp + random) % 100000000);
            
            accountNumber = bankCode + branchCode + sequentialNumber;
            
            
            isUnique = !accountRepository.existsByAccountNumber(accountNumber);
            
        } while (!isUnique);
        
        return accountNumber;
    }
}
