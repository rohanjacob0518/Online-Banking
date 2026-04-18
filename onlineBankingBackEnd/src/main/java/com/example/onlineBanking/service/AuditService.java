package com.example.onlineBanking.service;

import com.example.onlineBanking.modal.AuditLog;
import com.example.onlineBanking.modal.User;

import java.time.LocalDate;
import java.util.List;

public interface AuditService {
    void logActivity(User user, String action, String tableName, int recordId);
    
    List<AuditLog> getAllAuditLogs();
    List<AuditLog> getAuditLogsByTable(String tableName);
    List<AuditLog> getAuditLogsByUser(String username);
    List<AuditLog> filterAuditLogs(String action, String tableName, LocalDate dateFrom, LocalDate dateTo);
}