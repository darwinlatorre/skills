package com.example.app.auth.application.port.out;

import java.util.Optional;

import com.example.app.auth.application.query.result.User;

public interface UserPort {
    Optional<User> current();
}
