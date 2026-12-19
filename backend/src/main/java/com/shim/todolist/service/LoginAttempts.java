package com.shim.todolist.service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AuthenticationFailureBadCredentialsEvent;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.stereotype.Component;

import com.shim.todolist.repository.AccountRepository;

/** Slows down password guessing: too many wrong passwords lock the account for a while. */
@Component
public class LoginAttempts {

	static final int MAX_FAILURES = 10;
	private static final Duration LOCK_TIME = Duration.ofMinutes(15);

	private record Failures(int count, Instant last) {
		boolean expired() {
			return last.plus(LOCK_TIME).isBefore(Instant.now());
		}
	}

	private final Map<String, Failures> failures = new ConcurrentHashMap<>();
	private final AccountRepository accounts;

	public LoginAttempts(AccountRepository accounts) {
		this.accounts = accounts;
	}

	boolean isLocked(String username) {
		Failures f = failures.get(username);
		return f != null && f.count() >= MAX_FAILURES && !f.expired();
	}

	@EventListener
	void onFailure(AuthenticationFailureBadCredentialsEvent event) {
		String username = AccountService.normalize(event.getAuthentication().getName());
		// Only real accounts are counted, so made-up names cannot fill the memory
		if (!accounts.existsByUsername(username)) return;
		failures.merge(username, new Failures(1, Instant.now()),
				(old, first) -> old.expired() ? first : new Failures(old.count() + 1, first.last()));
	}

	@EventListener
	void onSuccess(AuthenticationSuccessEvent event) {
		failures.remove(AccountService.normalize(event.getAuthentication().getName()));
	}
}
