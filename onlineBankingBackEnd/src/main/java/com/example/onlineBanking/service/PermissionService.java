package com.example.onlineBanking.service;

import java.util.List;

public interface PermissionService {
    List<String> getPermissionsByRole(String roleName);
}
