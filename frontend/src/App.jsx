import { useState, useEffect } from 'react';
import { taskService } from './services/grpcClient';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  
  const [editingTask, setEditingTask] = useState(null);
  
  const [streaming, setStreaming] = useState(false);
  const [streamedTasks, setStreamedTasks] = useState([]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await taskService.getTasks(0, 50);
      setTasks(response.tasks);
    } catch (err) {
      setError('Failed to fetch tasks: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await taskService.createTask(title, description, priority);
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      await fetchTasks();
    } catch (err) {
      setError('Failed to create task: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (task) => {
    setLoading(true);
    setError(null);
    try {
      await taskService.updateTask(
        task.id,
        task.title,
        task.description,
        !task.completed,
        task.priority
      );
      await fetchTasks();
    } catch (err) {
      setError('Failed to update task: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    setLoading(true);
    setError(null);
    try {
      await taskService.deleteTask(id);
      await fetchTasks();
    } catch (err) {
      setError('Failed to delete task: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    if (!editingTask || !title.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await taskService.updateTask(
        editingTask.id,
        title,
        description,
        editingTask.completed,
        priority
      );
      setEditingTask(null);
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      await fetchTasks();
    } catch (err) {
      setError('Failed to update task: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setPriority('MEDIUM');
  };

  const handleStreamTasks = () => {
    setStreaming(true);
    setStreamedTasks([]);

    taskService.streamTasks(
      (task) => {
        setStreamedTasks((prev) => [...prev, task]);
      },
      (err) => {
        setError('Stream error: ' + err.message);
        setStreaming(false);
      },
      () => {
        setStreaming(false);
      }
    );
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return '#ef4444';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': return '#10b981';
      default: return '#6b7280';
    }
  };

  const formatDate = (timestamp) => {
    return new Date(parseInt(timestamp)).toLocaleString();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>gRPC Task Manager</h1>
        <p className="subtitle">Full-Stack Spring Boot + React + Vite with gRPC</p>
      </header>

      <div className="container">
        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError(null)}>✕</button>
          </div>
        )}

        {/* Task Form */}
        <div className="task-form-card">
          <h2>{editingTask ? ' Edit Task' : 'Create New Task'}</h2>
          <form onSubmit={editingTask ? handleUpdateTask : handleCreateTask}>
            <div className="form-group">
              <input
                type="text"
                placeholder="Task title *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="input"
              />
            </div>
            
            <div className="form-group">
              <textarea
                placeholder="Task description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
                className="input"
              />
            </div>
            
            <div className="form-group">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="input"
              >
                <option value="LOW"> Low Priority</option>
                <option value="MEDIUM"> Medium Priority</option>
                <option value="HIGH"> High Priority</option>
              </select>
            </div>
            
            <div className="button-group">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {editingTask ? 'Update Task' : 'Create Task'}
              </button>
              {editingTask && (
                <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                  ✕ Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Actions */}
        <div className="actions">
          <button onClick={fetchTasks} className="btn btn-secondary" disabled={loading}>
          Refresh Tasks
          </button>
          <button onClick={handleStreamTasks} className="btn btn-secondary" disabled={streaming}>
            {streaming ? '📡 Streaming...' : '📡 Stream Tasks'}
          </button>
        </div>

        {/* Streamed Tasks */}
        {streamedTasks.length > 0 && (
          <div className="streamed-section">
            <h3>Streamed Tasks ({streamedTasks.length})</h3>
            <div className="task-count">
              Real-time gRPC server streaming in action!
            </div>
          </div>
        )}

        {/* Task List */}
        <div className="task-list">
          <div className="task-list-header">
            <h2>Tasks ({tasks.length})</h2>
          </div>

          {loading && tasks.length === 0 ? (
            <div className="loading">⏳ Loading tasks via gRPC...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet! Create your first task above.</p>
            </div>
          ) : (
            <div className="tasks-grid">
              {tasks.map((task) => (
                <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                  <div className="task-header">
                    <div className="task-title-row">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggleComplete(task)}
                        className="checkbox"
                      />
                      <h3 className={task.completed ? 'strikethrough' : ''}>
                        {task.title}
                      </h3>
                    </div>
                    <div
                      className="priority-badge"
                      style={{ backgroundColor: getPriorityColor(task.priority) }}
                    >
                      {task.priority}
                    </div>
                  </div>
                  
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  
                  <div className="task-meta">
                    <small>{formatDate(task.createdAt)}</small>
                  </div>
                  
                  <div className="task-actions">
                    <button
                      onClick={() => handleEditTask(task)}
                      className="btn-small btn-edit"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="btn-small btn-delete"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;