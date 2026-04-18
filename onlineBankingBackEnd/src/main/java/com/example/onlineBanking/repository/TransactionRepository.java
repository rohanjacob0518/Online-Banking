package com.example.onlineBanking.repository;

import com.example.onlineBanking.modal.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Integer>, JpaSpecificationExecutor<Transaction> {

    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END FROM Transaction t WHERE (t.fromAccount.accountId = :accountId OR t.toAccount.accountId = :accountId) AND t.status = 'PENDING'")
    boolean hasPendingTransactions(@Param("accountId") int accountId);

    List<Transaction> findByFromAccountAccountIdOrToAccountAccountId(int fromAccountId, int toAccountId);
    
    @Query("SELECT t FROM Transaction t ORDER BY t.createdAt DESC")
    List<Transaction> findAllByOrderByCreatedAtDesc();
    
    @Query("SELECT t FROM Transaction t LEFT JOIN FETCH t.fromAccount fa LEFT JOIN FETCH fa.customer fc LEFT JOIN FETCH fc.user fu LEFT JOIN FETCH t.toAccount ta LEFT JOIN FETCH ta.customer tc LEFT JOIN FETCH tc.user tu ORDER BY t.createdAt DESC")
    List<Transaction> findAllWithAccountsAndCustomersOrderByCreatedAtDesc();
}