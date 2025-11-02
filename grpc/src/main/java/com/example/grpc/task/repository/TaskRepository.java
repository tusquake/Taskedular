package com.example.grpc.task.repository;

import com.example.grpc.task.entity.TaskEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<TaskEntity, String> {

    List<TaskEntity> findByCompleted(Boolean completed);

    Page<TaskEntity> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<TaskEntity> findByPriority(String priority);
}