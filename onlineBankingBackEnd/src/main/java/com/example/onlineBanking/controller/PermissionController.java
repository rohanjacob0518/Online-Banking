package com.example.onlineBanking.controller;

import com.example.onlineBanking.service.PermissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/permissions")
public class PermissionController {

    @Autowired
    private PermissionService permissionService;

    @GetMapping("/{roleName}")
    public ResponseEntity<List<String>> getPermissions(@PathVariable String roleName) {
        List<String> permissions = permissionService.getPermissionsByRole(roleName);
        return ResponseEntity.ok(permissions);
    }
}
