package com.example.app.auth.application.port.in;

import com.example.app.auth.application.query.result.User;

public interface GetUserUseCase {
    User handle();
}
