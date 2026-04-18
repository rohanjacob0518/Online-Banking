package com.example.onlineBanking.service;

import com.example.onlineBanking.modal.Role;

import java.util.List;

public interface RoleService {
    List<Role> getAllRoles();
    Role getRoleById(int id);
    Role createRole(Role role);
    Role updateRole(int id, Role role);
    void deleteRole(int id);
}

