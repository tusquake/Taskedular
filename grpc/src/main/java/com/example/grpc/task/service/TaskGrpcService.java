package com.example.grpc.task.service;

import com.example.grpc.task.*;
import com.example.grpc.task.CreateTaskRequest;
import com.example.grpc.task.CreateTaskResponse;
import com.example.grpc.task.DeleteTaskRequest;
import com.example.grpc.task.DeleteTaskResponse;
import com.example.grpc.task.GetTaskRequest;
import com.example.grpc.task.GetTaskResponse;
import com.example.grpc.task.GetTasksRequest;
import com.example.grpc.task.GetTasksResponse;
import com.example.grpc.task.StreamTasksRequest;
import com.example.grpc.task.Task;
import com.example.grpc.task.TaskServiceGrpc;
import com.example.grpc.task.UpdateTaskRequest;
import com.example.grpc.task.UpdateTaskResponse;
import com.example.grpc.task.entity.TaskEntity;
import com.example.grpc.task.repository.TaskRepository;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import net.devh.boot.grpc.server.service.GrpcService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.stream.Collectors;

@GrpcService
public class TaskGrpcService extends TaskServiceGrpc.TaskServiceImplBase {

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public void createTask(CreateTaskRequest request, StreamObserver<CreateTaskResponse> responseObserver) {
        try {
            TaskEntity entity = TaskEntity.builder()
                    .title(request.getTitle())
                    .description(request.getDescription())
                    .priority(request.getPriority().isEmpty() ? "MEDIUM" : request.getPriority())
                    .completed(false)
                    .createdAt(System.currentTimeMillis())
                    .build();

            TaskEntity saved = taskRepository.save(entity);

            Task task = mapToProto(saved);

            CreateTaskResponse response = CreateTaskResponse.newBuilder()
                    .setTask(task)
                    .setMessage("Task created successfully")
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();

        } catch (Exception e) {
            responseObserver.onError(
                    Status.INTERNAL
                            .withDescription("Error creating task: " + e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    @Override
    public void getTasks(GetTasksRequest request, StreamObserver<GetTasksResponse> responseObserver) {
        try {
            int page = request.getPage() > 0 ? request.getPage() : 0;
            int size = request.getSize() > 0 ? request.getSize() : 10;

            Pageable pageable = PageRequest.of(page, size);
            Page<TaskEntity> taskPage = taskRepository.findAllByOrderByCreatedAtDesc(pageable);

            List<Task> tasks = taskPage.getContent().stream()
                    .map(this::mapToProto)
                    .collect(Collectors.toList());

            GetTasksResponse response = GetTasksResponse.newBuilder()
                    .addAllTasks(tasks)
                    .setTotal((int) taskPage.getTotalElements())
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();

        } catch (Exception e) {
            responseObserver.onError(
                    Status.INTERNAL
                            .withDescription("Error fetching tasks: " + e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    @Override
    public void getTask(GetTaskRequest request, StreamObserver<GetTaskResponse> responseObserver) {
        try {
            TaskEntity entity = taskRepository.findById(request.getId())
                    .orElseThrow(() -> new RuntimeException("Task not found"));

            Task task = mapToProto(entity);

            GetTaskResponse response = GetTaskResponse.newBuilder()
                    .setTask(task)
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();

        } catch (RuntimeException e) {
            responseObserver.onError(
                    Status.NOT_FOUND
                            .withDescription(e.getMessage())
                            .asRuntimeException()
            );
        } catch (Exception e) {
            responseObserver.onError(
                    Status.INTERNAL
                            .withDescription("Error fetching task: " + e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    @Override
    public void updateTask(UpdateTaskRequest request, StreamObserver<UpdateTaskResponse> responseObserver) {
        try {
            TaskEntity entity = taskRepository.findById(request.getId())
                    .orElseThrow(() -> new RuntimeException("Task not found"));

            entity.setTitle(request.getTitle());
            entity.setDescription(request.getDescription());
            entity.setCompleted(request.getCompleted());
            entity.setPriority(request.getPriority());

            TaskEntity updated = taskRepository.save(entity);

            Task task = mapToProto(updated);

            UpdateTaskResponse response = UpdateTaskResponse.newBuilder()
                    .setTask(task)
                    .setMessage("Task updated successfully")
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();

        } catch (RuntimeException e) {
            responseObserver.onError(
                    Status.NOT_FOUND
                            .withDescription(e.getMessage())
                            .asRuntimeException()
            );
        } catch (Exception e) {
            responseObserver.onError(
                    Status.INTERNAL
                            .withDescription("Error updating task: " + e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    @Override
    public void deleteTask(DeleteTaskRequest request, StreamObserver<DeleteTaskResponse> responseObserver) {
        try {
            if (!taskRepository.existsById(request.getId())) {
                throw new RuntimeException("Task not found");
            }

            taskRepository.deleteById(request.getId());

            DeleteTaskResponse response = DeleteTaskResponse.newBuilder()
                    .setSuccess(true)
                    .setMessage("Task deleted successfully")
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();

        } catch (RuntimeException e) {
            responseObserver.onError(
                    Status.NOT_FOUND
                            .withDescription(e.getMessage())
                            .asRuntimeException()
            );
        } catch (Exception e) {
            responseObserver.onError(
                    Status.INTERNAL
                            .withDescription("Error deleting task: " + e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    @Override
    public void streamTasks(StreamTasksRequest request, StreamObserver<Task> responseObserver) {
        try {
            List<TaskEntity> tasks = taskRepository.findAll();

            for (TaskEntity entity : tasks) {
                Task task = mapToProto(entity);
                responseObserver.onNext(task);
                Thread.sleep(500); // Simulate streaming delay
            }

            responseObserver.onCompleted();

        } catch (Exception e) {
            responseObserver.onError(
                    Status.INTERNAL
                            .withDescription("Error streaming tasks: " + e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    private Task mapToProto(TaskEntity entity) {
        return Task.newBuilder()
                .setId(entity.getId())
                .setTitle(entity.getTitle())
                .setDescription(entity.getDescription() != null ? entity.getDescription() : "")
                .setCompleted(entity.getCompleted())
                .setCreatedAt(entity.getCreatedAt())
                .setPriority(entity.getPriority())
                .build();
    }
}