package com.shim.todolist.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.shim.todolist.repository.AccountRepository;
import com.shim.todolist.repository.TaskRepository;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTests {

	private static final String PASSWORD = "test-password-1";

	@Autowired
	private MockMvc mvc;
	@Autowired
	private AccountRepository accounts;
	@Autowired
	private TaskRepository tasks;
	@Autowired
	private JdbcTemplate jdbc;

	@BeforeEach
	void setUp() {
		tasks.deleteAll();
		accounts.deleteAll();
	}

	private ResultActions register(String username, String password) throws Exception {
		return mvc.perform(post("/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
				.content("{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password)));
	}

	private ResultActions login(String username, String password) throws Exception {
		return mvc.perform(post("/auth/login").with(csrf()).param("username", username).param("password", password));
	}

	private MockHttpSession session(String username) throws Exception {
		return (MockHttpSession) login(username, PASSWORD).andExpect(status().isNoContent())
				.andReturn().getRequest().getSession(false);
	}

	@Test
	void registerLoginAndLogout() throws Exception {
		mvc.perform(get("/auth/me")).andExpect(status().isNoContent());
		register("Alice", PASSWORD).andExpect(status().isCreated());
		assertThat(accounts.findByUsername("alice").orElseThrow().getPasswordHash()).startsWith("{bcrypt}");

		MockHttpSession session = session("ALICE");
		mvc.perform(get("/auth/me").session(session)).andExpect(jsonPath("$.username").value("alice"));
		mvc.perform(get("/task/getAll").session(session)).andExpect(status().isOk());

		mvc.perform(post("/auth/logout").session(session).with(csrf())).andExpect(status().isNoContent());
		assertThat(session.isInvalid()).isTrue();
	}

	@Test
	void usernamesAreUniqueIgnoringCase() throws Exception {
		register("bob", PASSWORD).andExpect(status().isCreated());
		register("BOB", PASSWORD).andExpect(status().isConflict());
	}

	@ParameterizedTest
	@CsvSource({ "ab,test-password-1", "a b c,test-password-1", "carol,short", "carol,パスワードは半角で入力してください" })
	void badRegistrationIsRejected(String username, String password) throws Exception {
		register(username, password).andExpect(status().isBadRequest());
	}

	@Test
	void wrongPasswordAndUnknownUserLookTheSame() throws Exception {
		register("dave", PASSWORD);
		login("dave", "wrong").andExpect(status().isUnauthorized());
		login("nobody", "wrong").andExpect(status().isUnauthorized());
	}

	@Test
	void tooManyWrongPasswordsLockTheAccount() throws Exception {
		register("erin", PASSWORD);
		for (int i = 0; i < 10; i++) login("erin", "wrong").andExpect(status().isUnauthorized());
		login("erin", PASSWORD).andExpect(status().isTooManyRequests());
	}

	@Test
	void loginAndRegisterNeedACsrfToken() throws Exception {
		mvc.perform(post("/auth/login").param("username", "x").param("password", "y")).andExpect(status().isForbidden());
		mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON).content("{}"))
				.andExpect(status().isForbidden());
	}

	@Test
	void onlyTheFirstAccountTakesOverOldTasks() throws Exception {
		jdbc.update("insert into task (title, url) values ('Old', 'https://example.com')");
		register("first", PASSWORD);
		register("second", PASSWORD);
		mvc.perform(get("/task/getAll").session(session("first"))).andExpect(jsonPath("$.length()").value(1));
		mvc.perform(get("/task/getAll").session(session("second"))).andExpect(jsonPath("$.length()").value(0));
	}
}
