import { TaskServiceClient } from '../proto/task_grpc_web_pb';
import {
    CreateTaskRequest,
    DeleteTaskRequest,
    GetTaskRequest,
    GetTasksRequest,
    StreamTasksRequest,
    UpdateTaskRequest
} from '../proto/task_pb.';

const client = new TaskServiceClient('http://localhost:9090', null, null);

export const taskService = {
    createTask: (title, description, priority = 'MEDIUM') => {
        return new Promise((resolve, reject) => {
            const request = new CreateTaskRequest();
            request.setTitle(title);
            request.setDescription(description);
            request.setPriority(priority);

            client.createTask(request, {}, (err, response) => {
                if (err) {
                    console.error('Error creating task:', err);
                    reject(err);
                } else {
                    const task = response.getTask();
                    resolve({
                        id: task.getId(),
                        title: task.getTitle(),
                        description: task.getDescription(),
                        completed: task.getCompleted(),
                        createdAt: task.getCreatedAt(),
                        priority: task.getPriority(),
                        message: response.getMessage()
                    });
                }
            });
        });
    },

    getTasks: (page = 0, size = 10) => {
        return new Promise((resolve, reject) => {
            const request = new GetTasksRequest();
            request.setPage(page);
            request.setSize(size);

            client.getTasks(request, {}, (err, response) => {
                if (err) {
                    console.error('Error fetching tasks:', err);
                    reject(err);
                } else {
                    const tasks = response.getTasksList().map(task => ({
                        id: task.getId(),
                        title: task.getTitle(),
                        description: task.getDescription(),
                        completed: task.getCompleted(),
                        createdAt: task.getCreatedAt(),
                        priority: task.getPriority()
                    }));
                    resolve({
                        tasks,
                        total: response.getTotal()
                    });
                }
            });
        });
    },

    getTask: (id) => {
        return new Promise((resolve, reject) => {
            const request = new GetTaskRequest();
            request.setId(id);

            client.getTask(request, {}, (err, response) => {
                if (err) {
                    console.error('Error fetching task:', err);
                    reject(err);
                } else {
                    const task = response.getTask();
                    resolve({
                        id: task.getId(),
                        title: task.getTitle(),
                        description: task.getDescription(),
                        completed: task.getCompleted(),
                        createdAt: task.getCreatedAt(),
                        priority: task.getPriority()
                    });
                }
            });
        });
    },

    updateTask: (id, title, description, completed, priority) => {
        return new Promise((resolve, reject) => {
            const request = new UpdateTaskRequest();
            request.setId(id);
            request.setTitle(title);
            request.setDescription(description);
            request.setCompleted(completed);
            request.setPriority(priority);

            client.updateTask(request, {}, (err, response) => {
                if (err) {
                    console.error('Error updating task:', err);
                    reject(err);
                } else {
                    const task = response.getTask();
                    resolve({
                        id: task.getId(),
                        title: task.getTitle(),
                        description: task.getDescription(),
                        completed: task.getCompleted(),
                        createdAt: task.getCreatedAt(),
                        priority: task.getPriority(),
                        message: response.getMessage()
                    });
                }
            });
        });
    },

    deleteTask: (id) => {
        return new Promise((resolve, reject) => {
            const request = new DeleteTaskRequest();
            request.setId(id);

            client.deleteTask(request, {}, (err, response) => {
                if (err) {
                    console.error('Error deleting task:', err);
                    reject(err);
                } else {
                    resolve({
                        success: response.getSuccess(),
                        message: response.getMessage()
                    });
                }
            });
        });
    },

    streamTasks: (onTaskReceived, onError, onComplete) => {
        const request = new StreamTasksRequest();
        const stream = client.streamTasks(request, {});

        stream.on('data', (task) => {
            onTaskReceived({
                id: task.getId(),
                title: task.getTitle(),
                description: task.getDescription(),
                completed: task.getCompleted(),
                createdAt: task.getCreatedAt(),
                priority: task.getPriority()
            });
        });

        stream.on('error', (err) => {
            console.error('Stream error:', err);
            if (onError) onError(err);
        });

        stream.on('end', () => {
            console.log('Stream ended');
            if (onComplete) onComplete();
        });

        return stream;
    }
};

export default client;