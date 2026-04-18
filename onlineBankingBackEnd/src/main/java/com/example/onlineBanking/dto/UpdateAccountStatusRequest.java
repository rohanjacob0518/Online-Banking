package com.example.onlineBanking.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;

public class UpdateAccountStatusRequest {

    @NotEmpty(message = "Status is required")
    @Pattern(regexp = "INACTIVE", message = "The only supported status update is to INACTIVE")
    private String status;

    
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
