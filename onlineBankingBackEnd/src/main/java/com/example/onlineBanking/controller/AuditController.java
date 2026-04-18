package com.example.onlineBanking.controller;

import com.example.onlineBanking.modal.AuditLog;
import com.example.onlineBanking.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditController {

    @Autowired
    private AuditService auditService;

    @GetMapping
    public ResponseEntity<List<AuditLog>> getAllAuditLogs() {
        List<AuditLog> auditLogs = auditService.getAllAuditLogs();
        return ResponseEntity.ok(auditLogs);
    }

    @GetMapping("/table/{tableName}")
    public ResponseEntity<List<AuditLog>> getAuditLogsByTable(@PathVariable String tableName) {
        List<AuditLog> auditLogs = auditService.getAuditLogsByTable(tableName);
        return ResponseEntity.ok(auditLogs);
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<List<AuditLog>> getAuditLogsByUser(@PathVariable String username) {
        List<AuditLog> auditLogs = auditService.getAuditLogsByUser(username);
        return ResponseEntity.ok(auditLogs);
    }

    @GetMapping("/filter")
    public ResponseEntity<List<AuditLog>> filterAuditLogs(
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String tableName,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo) {
        List<AuditLog> auditLogs = auditService.filterAuditLogs(action, tableName, dateFrom, dateTo);
        return ResponseEntity.ok(auditLogs);
    }
}

