package com.shim.todolist.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.shim.todolist.model.Task;
import com.shim.todolist.repository.TaskRepository;
import com.shim.todolist.service.AccountPrincipal;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TaskControllerTests {

	private static final String VALID = """
			{"title":"Read the docs","url":"https://spring.io/guides"}""";

	@Autowired
	private MockMvc mvc;
	@Autowired
	private TaskRepository repository;
	@Autowired
	private JdbcTemplate jdbc;

	private final AccountPrincipal me = new AccountPrincipal(1, "me", "unused", false);
	private int savedId;

	private ResultActions call(MockHttpServletRequestBuilder request) throws Exception {
		return mvc.perform(request.with(user(me)).with(csrf()));
	}

	@BeforeEach
	void setUp() {
		repository.deleteAll();
		Task task = new Task();
		task.setOwnerId(me.id());
		task.setTitle("Saved");
		task.setUrl("https://example.com");
		savedId = repository.save(task).getId();
	}

	@Test
	void addReturnsTheCreatedTask() throws Exception {
		call(post("/task/add").contentType(MediaType.APPLICATION_JSON).content(VALID))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.id").isNumber())
				.andExpect(jsonPath("$.title").value("Read the docs"))
				.andExpect(jsonPath("$.createdAt").isString());
	}

	@Test
	void addCannotOverwriteAnExistingTaskByItsId() throws Exception {
		call(post("/task/add").contentType(MediaType.APPLICATION_JSON).content("""
				{"id":%d,"title":"Hijacked","url":"https://example.org"}""".formatted(savedId)));
		assertThat(repository.findById(savedId).orElseThrow().getTitle()).isEqualTo("Saved");
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"""
			{"title":"x","url":"javascript:alert(1)"}""",
			"""
			{"title":"x","url":"data:text/html,x"}""",
			"""
			{"title":" ","url":"https://example.com"}""",
			"""
			{"title":"x"}""",
			"not json" })
	void invalidInputIsRejected(String body) throws Exception {
		call(post("/task/add").contentType(MediaType.APPLICATION_JSON).content(body))
				.andExpect(status().isBadRequest());
		call(put("/task/update/" + savedId).contentType(MediaType.APPLICATION_JSON).content(body))
				.andExpect(status().isBadRequest());
		assertThat(repository.count()).isEqualTo(1);
	}

	@Test
	void tooLongTitleIsRejected() throws Exception {
		call(post("/task/add").contentType(MediaType.APPLICATION_JSON).content("""
				{"title":"%s","url":"https://example.com"}""".formatted("a".repeat(256))))
				.andExpect(status().isBadRequest());
	}

	@Test
	void updateAndDelete() throws Exception {
		call(put("/task/update/" + savedId).contentType(MediaType.APPLICATION_JSON).content(VALID))
				.andExpect(status().isOk());
		call(get("/task/get/" + savedId)).andExpect(jsonPath("$.title").value("Read the docs"));
		call(delete("/task/delete/" + savedId)).andExpect(status().isNoContent());
		call(get("/task/getAll")).andExpect(jsonPath("$.length()").value(0));
	}

	@Test
	void tasksSavedBeforeCreatedAtExistedAreStillListed() throws Exception {
		repository.deleteAll();
		jdbc.update("insert into task (title, url, owner_id) values ('Old', 'https://example.com', 1)");
		call(get("/task/getAll"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].title").value("Old"))
				.andExpect(jsonPath("$[0].createdAt").isEmpty());
	}

	@Test
	void tasksOfOtherAccountsAreInvisible() throws Exception {
		AccountPrincipal other = new AccountPrincipal(2, "other", "unused", false);
		mvc.perform(get("/task/getAll").with(user(other))).andExpect(jsonPath("$.length()").value(0));
		mvc.perform(get("/task/get/" + savedId).with(user(other))).andExpect(status().isNotFound());
		mvc.perform(put("/task/update/" + savedId).with(user(other)).with(csrf())
				.contentType(MediaType.APPLICATION_JSON).content(VALID)).andExpect(status().isNotFound());
		mvc.perform(delete("/task/delete/" + savedId).with(user(other)).with(csrf())).andExpect(status().isNotFound());
		assertThat(repository.findById(savedId).orElseThrow().getTitle()).isEqualTo("Saved");
	}

	@Test
	void loginAndCsrfTokenAreRequired() throws Exception {
		mvc.perform(get("/task/getAll")).andExpect(status().isUnauthorized());
		mvc.perform(delete("/task/delete/" + savedId).with(user(me))).andExpect(status().isForbidden());
	}

	@Test
	void missingTaskIsNotFound() throws Exception {
		call(get("/task/get/999999")).andExpect(status().isNotFound());
		call(delete("/task/delete/999999")).andExpect(status().isNotFound());
		call(put("/task/update/999999").contentType(MediaType.APPLICATION_JSON).content(VALID))
				.andExpect(status().isNotFound());
	}

	@Test
	void onlyTheFrontendOriginIsAllowed() throws Exception {
		call(options("/task/add").header("Origin", "http://localhost:3000")
				.header("Access-Control-Request-Method", "POST")
				.header("Access-Control-Request-Headers", "content-type"))
				.andExpect(status().isOk())
				.andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
		call(get("/task/getAll").header("Origin", "https://evil.example"))
				.andExpect(status().isForbidden());
	}

	@Test
	void simpleCrossSiteFormPostIsRejected() throws Exception {
		call(post("/task/add").contentType(MediaType.TEXT_PLAIN).content(VALID))
				.andExpect(status().isUnsupportedMediaType());
	}

	@Test
	void responsesCarrySecurityHeadersAndOtherPathsAreClosed() throws Exception {
		call(get("/task/getAll"))
				.andExpect(header().string("X-Content-Type-Options", "nosniff"))
				.andExpect(header().string("X-Frame-Options", "DENY"))
				.andExpect(header().exists("Content-Security-Policy"));
		call(get("/anything")).andExpect(status().isForbidden());
	}
}
