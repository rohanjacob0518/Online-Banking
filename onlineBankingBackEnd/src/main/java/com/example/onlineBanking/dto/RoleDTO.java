package com.example.onlineBanking.dto;

import com.example.onlineBanking.modal.Role;

public class RoleDTO {
    private int id;
    private String name;

    public RoleDTO(Role role) {
        this.id = role.getRoleId();
        this.name = role.getRoleName();
    }

    
    public int getId() {
        return id;
    }
    public void setId(int id) {
        this.id = id;
    }
    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }
}