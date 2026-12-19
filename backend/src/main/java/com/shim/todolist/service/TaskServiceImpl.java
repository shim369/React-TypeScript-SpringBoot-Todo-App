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
	public Task addTask(int ownerId, String title, String url) {
		Task task = new Task();
		task.setOwnerId(ownerId);
		task.setTitle(title);
		task.setUrl(url);
		return taskRepository.save(task);
	}

	@Override
	public List<Task> getAllTasks(int ownerId) {
		return taskRepository.findAllByOwnerId(ownerId);
	}

	@Override
	public Task getTaskById(int ownerId, int id) {
		return taskRepository.findByIdAndOwnerId(id, ownerId).orElseThrow(() -> new TaskNotFoundException(id));
	}

	@Override
	@Transactional
	public Task updateTask(int ownerId, int id, String title, String url) {
		Task task = getTaskById(ownerId, id);
		task.setTitle(title);
		task.setUrl(url);
		return task;
	}

	@Override
	@Transactional
	public void deleteTask(int ownerId, int id) {
		taskRepository.delete(getTaskById(ownerId, id));
	}
}
