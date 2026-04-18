package com.example.onlineBanking.service;

import com.example.onlineBanking.exception.UnauthorizedAccessException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class PermissionServiceImpl implements PermissionService {

    private static final Map<String, List<String>> rolePermissions = Map.of(
        "Customer", List.of("VIEW_ACCOUNTS", "VIEW_TRANSACTIONS", "TRANSFER_FUNDS"),
        "Employee", List.of("MANAGE_CUSTOMERS", "MANAGE_ACCOUNTS", "APPROVE_TRANSACTIONS"),
        "Admin", List.of("MANAGE_USERS", "MANAGE_ROLES", "VIEW_SYSTEM_LOGS")
    );

    @Override
    public List<String> getPermissionsByRole(String roleName) {
        if (!rolePermissions.containsKey(roleName)) {
           
            throw new UnauthorizedAccessException("Access Denied: The role '" + roleName + "' is not valid.");
        }
        return rolePermissions.get(roleName);
    }
}
