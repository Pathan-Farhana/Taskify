import { useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { DataContext } from '../context/DataContext';

const TaskModal = ({ open, onClose, projectOptions, users, task, onSuccess }) => {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    projectId: task?.project?._id || '',
    assigneeId: task?.assignee?._id || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'todo',
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        projectId: task.project?._id || '',
        assigneeId: task.assignee?._id || '',
        priority: task.priority || 'medium',
        status: task.status || 'todo',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '',
      });
    }
  }, [task]);

  if (!open) return null;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.projectId) {
      return setError('Title and project are required');
    }
    if (form.dueDate && new Date(form.dueDate) < new Date(new Date().toISOString().slice(0, 10))) {
      setError('Due date cannot be in the past');
      return;
    }

    try {
      if (task) {
        await api.put(`/tasks/${task._id}`, {
          title: form.title,
          description: form.description,
          assigneeId: form.assigneeId,
          priority: form.priority,
          status: form.status,
          dueDate: form.dueDate,
        });
      } else {
        await api.post('/tasks', {
          title: form.title,
          description: form.description,
          projectId: form.projectId,
          assigneeId: form.assigneeId,
          priority: form.priority,
          status: form.status,
          dueDate: form.dueDate,
        });
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save task');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{task ? 'Edit Task' : 'New Task'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Title</label>
            <input className="input" name="title" value={form.title} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea className="textarea" name="description" value={form.description} onChange={handleChange} rows="4" />
          </div>
          <div className="field">
            <label>Project</label>
            <select className="select" name="projectId" value={form.projectId} onChange={handleChange}>
              <option value="">Select project</option>
              {projectOptions.map((project) => (
                <option key={project._id} value={project._id}>{project.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Assignee</label>
            <select className="select" name="assigneeId" value={form.assigneeId} onChange={handleChange}>
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>{user.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Priority</label>
            <select className="select" name="priority" value={form.priority} onChange={handleChange}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="field">
            <label>Status</label>
            <select className="select" name="status" value={form.status} onChange={handleChange}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="field">
            <label>Due Date</label>
            <input className="input" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
          </div>
          {error && <div className="error">{error}</div>}
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button className="button" type="submit">Save</button>
            <button className="button secondary" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const TasksPage = () => {
  const { user } = useContext(AuthContext);
  const { tasks, projects, users, fetchTasks, setTasks } = useContext(DataContext);
  const [filters, setFilters] = useState({ projectId: '', status: '', priority: '', search: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);

  useEffect(() => {
    fetchTasks(filters);
  }, [filters, fetchTasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => task.title.toLowerCase().includes(filters.search.toLowerCase()));
  }, [tasks, filters.search]);

  const handleStatusChange = async (task, newStatus) => {
    try {
      const { data } = await api.put(`/tasks/${task._id}`, { status: newStatus });
      setTasks((prev) => prev.map((item) => (item._id === data._id ? data : item)));
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((prev) => prev.filter((item) => item._id !== task._id));
    } catch (error) {
      console.error(error);
    }
  };

  const canEdit = (task) => user.role === 'admin' || task.createdBy?._id === user.id || task.assignee?._id === user.id;
  const canDelete = (task) => user.role === 'admin' || task.createdBy?._id === user.id;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 className="page-title">Tasks</h1>
        <button className="button" onClick={() => { setActiveTask(null); setModalOpen(true); }}>New Task</button>
      </div>

      <div className="card grid grid-3" style={{ gap: 12, marginBottom: 20 }}>
        <div>
          <select className="select" name="projectId" value={filters.projectId} onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}>
            <option value="">All projects</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>{project.name}</option>
            ))}
          </select>
        </div>
        <div>
          <select className="select" name="status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All status</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <select className="select" name="priority" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
            <option value="">All priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <div className="field" style={{ marginBottom: 20 }}>
        <input className="input" placeholder="Search tasks by title" name="search" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Project</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Assignee</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => (
              <tr key={task._id}>
                <td>{task.title}</td>
                <td>{task.project?.name || 'Unknown'}</td>
                <td><span className={`badge ${task.priority}`}>{task.priority}</span></td>
                <td>
                  <select className="select" value={task.status} onChange={(e) => handleStatusChange(task, e.target.value)}>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </td>
                <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</td>
                <td>
                  {task.assignee ? (
                    <span className="avatar">{task.assignee.name.charAt(0)}</span>
                  ) : 'Unassigned'}
                </td>
                <td>
                  {canEdit(task) && <button className="button secondary" style={{ marginRight: 8 }} onClick={() => { setActiveTask(task); setModalOpen(true); }}>Edit</button>}
                  {canDelete(task) && <button className="button secondary" onClick={() => handleDelete(task)}>Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectOptions={projects}
        users={users}
        task={activeTask}
        onSuccess={() => fetchTasks(filters)}
      />
    </div>
  );
};

export default TasksPage;
