package com.example.onlineBanking.service;

import com.example.onlineBanking.modal.AuditLog;
import com.example.onlineBanking.modal.User;
import com.example.onlineBanking.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditServiceImpl implements AuditService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Override
    public void logActivity(User user, String action, String tableName, int recordId) {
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
    public List<AuditLog> getAllAuditLogs() {
        return auditLogRepository.findAll();
    }

    @Override
    public List<AuditLog> getAuditLogsByTable(String tableName) {
        return auditLogRepository.findByTableName(tableName);
    }

    @Override
    public List<AuditLog> getAuditLogsByUser(String username) {
        return auditLogRepository.findByUserUsername(username);
    }

    @Override
    public List<AuditLog> filterAuditLogs(String action, String tableName, LocalDate dateFrom, LocalDate dateTo) {
        List<AuditLog> allLogs = auditLogRepository.findAll();
        
        return allLogs.stream()
                .filter(log -> action == null || log.getAction().equals(action))
                .filter(log -> tableName == null || log.getTableName().equals(tableName))
                .filter(log -> dateFrom == null || log.getTimestamp().toLocalDate().isAfter(dateFrom.minusDays(1)))
                .filter(log -> dateTo == null || log.getTimestamp().toLocalDate().isBefore(dateTo.plusDays(1)))
                .collect(Collectors.toList());
    }
}