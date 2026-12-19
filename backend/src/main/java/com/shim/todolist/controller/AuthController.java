package com.shim.todolist.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.shim.todolist.service.AccountPrincipal;
import com.shim.todolist.service.AccountService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** /auth/login and /auth/logout are handled by Spring Security, see SecurityConfig. */
@RestController
@RequestMapping("/auth")
public class AuthController {

	public record RegisterRequest(
			@NotNull @Pattern(regexp = "[A-Za-z0-9_-]{3,30}") String username,
			// Printable ASCII, because bcrypt only takes 72 bytes
			@NotNull @Pattern(regexp = "[ -~]{10,64}") String password) {

		@Override
		public String toString() { // keeps the password out of logs
			return "RegisterRequest[username=" + username + "]";
		}
	}

	public record Me(String username) {
	}

	private final AccountService accountService;

	public AuthController(AccountService accountService) {
		this.accountService = accountService;
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public void register(@Valid @RequestBody RegisterRequest request) {
		accountService.register(request.username(), request.password());
	}

	/** 204 when nobody is logged in. */
	@GetMapping("/me")
	public ResponseEntity<Me> me(@AuthenticationPrincipal AccountPrincipal me) {
		return me == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(new Me(me.getUsername()));
	}
}
