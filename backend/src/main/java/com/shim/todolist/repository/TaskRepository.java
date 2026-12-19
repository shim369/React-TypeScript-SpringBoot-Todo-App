package com.shim.todolist.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.shim.todolist.model.Task;

public interface TaskRepository extends JpaRepository<Task, Integer> {

	List<Task> findAllByOwnerId(int ownerId);

	Optional<Task> findByIdAndOwnerId(int id, int ownerId);

	@Modifying
	@Query("update Task t set t.ownerId = :ownerId where t.ownerId is null")
	void claimUnowned(int ownerId);
}
