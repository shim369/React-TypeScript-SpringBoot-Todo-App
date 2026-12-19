package com.shim.todolist.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shim.todolist.model.Task;
import com.shim.todolist.repository.TaskRepository;

@Service
@Transactional(readOnly = true)
public class TaskServiceImpl implements TaskService {

	private final TaskRepository taskRepository;

	public TaskServiceImpl(TaskRepository taskRepository) {
		this.taskRepository = taskRepository;
	}

	@Override
	@Transactional
	public Task addTask(String title, String url) {
		Task task = new Task();
		task.setTitle(title);
		task.setUrl(url);
		return taskRepository.save(task);
	}

	@Override
	public List<Task> getAllTasks() {
		return taskRepository.findAll();
	}

	@Override
	public Task getTaskById(int id) {
		return taskRepository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
	}

	@Override
	@Transactional
	public Task updateTask(int id, String title, String url) {
		Task task = getTaskById(id);
		task.setTitle(title);
		task.setUrl(url);
		return task;
	}

	@Override
	@Transactional
	public void deleteTask(int id) {
		taskRepository.delete(getTaskById(id));
	}
}
