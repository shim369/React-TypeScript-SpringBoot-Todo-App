package com.shim.todolist.service;

import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shim.todolist.model.Account;
import com.shim.todolist.repository.AccountRepository;
import com.shim.todolist.repository.TaskRepository;

@Service
public class AccountService implements UserDetailsService {

	private final AccountRepository accounts;
	private final TaskRepository tasks;
	private final PasswordEncoder passwordEncoder;
	private final LoginAttempts attempts;

	public AccountService(AccountRepository accounts, TaskRepository tasks, PasswordEncoder passwordEncoder,
			LoginAttempts attempts) {
		this.accounts = accounts;
		this.tasks = tasks;
		this.passwordEncoder = passwordEncoder;
		this.attempts = attempts;
	}

	static String normalize(String username) {
		return username.strip().toLowerCase(Locale.ROOT);
	}

	/** The first account also takes over the tasks that were saved before login existed. */
	@Transactional
	public void register(String rawUsername, String password) {
		String username = normalize(rawUsername);
		if (accounts.existsByUsername(username)) throw new UsernameTakenException();
		boolean first = accounts.count() == 0;
		Account account;
		try {
			account = accounts.saveAndFlush(new Account(username, passwordEncoder.encode(password)));
		} catch (DataIntegrityViolationException e) { // registered by someone else just now
			throw new UsernameTakenException();
		}
		if (first) tasks.claimUnowned(account.getId());
	}

	@Override
	public UserDetails loadUserByUsername(String rawUsername) {
		String username = normalize(rawUsername);
		Account account = accounts.findByUsername(username)
				.orElseThrow(() -> new UsernameNotFoundException("Unknown user"));
		return new AccountPrincipal(account.getId(), username, account.getPasswordHash(), attempts.isLocked(username));
	}
}
