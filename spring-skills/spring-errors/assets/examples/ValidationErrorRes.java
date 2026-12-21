package com.example.app.shared.infrastructure.adapter.in.web.exception.dto;

public record ValidationErrorRes(
        String field,
        String message
) {
}
