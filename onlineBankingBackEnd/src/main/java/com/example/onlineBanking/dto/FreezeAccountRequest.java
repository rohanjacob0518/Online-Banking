package com.example.onlineBanking.dto;

public class FreezeAccountRequest {
    private int accountId;
    private String reason;

    public FreezeAccountRequest() {}

    public FreezeAccountRequest(int accountId, String reason) {
        this.accountId = accountId;
        this.reason = reason;
    }

    public int getAccountId() {
        return accountId;
    }

    public void setAccountId(int accountId) {
        this.accountId = accountId;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
