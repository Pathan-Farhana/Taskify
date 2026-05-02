import { useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { DataContext } from '../context/DataContext';

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const { tasks, projects, loading } = useContext(DataContext);

  const stats = useMemo(() => {
    if (!Array.isArray(tasks)) return { total: 0, inProgress: 0, completed: 0, overdue: 0 };
    const now = new Date();
    const total = tasks.length;
    const inProgress = tasks.filter((task) => task.status === 'in_progress').length;
    const completed = tasks.filter((task) => task.status === 'done').length;
    const overdue = tasks.filter((task) => task.dueDate && new Date(task.dueDate) < now && task.status !== 'done').length;
    return { total, inProgress, completed, overdue };
  }, [tasks]);

  const myTasks = useMemo(() => {
    if (!Array.isArray(tasks)) return [];
    return tasks.filter((task) => task.assignee?._id === user.id);
  }, [tasks, user.id]);

  const projectProgress = useMemo(() => {
    if (!Array.isArray(projects)) return [];
    return projects.map((project) => {
      const projectTasks = tasks.filter((task) => task.project?._id === project._id);
      const done = projectTasks.filter((task) => task.status === 'done').length;
      const total = projectTasks.length;
      return { ...project, done, total };
    });
  }, [projects, tasks]);

  if (loading) {
    return <div className="container">Loading dashboard...</div>;
  }

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3>Total Tasks</h3>
          <p style={{ fontSize: 28, margin: 0 }}>{stats.total}</p>
        </div>
        <div className="card">
          <h3>In Progress</h3>
          <p style={{ fontSize: 28, margin: 0 }}>{stats.inProgress}</p>
        </div>
        <div className="card">
          <h3>Completed</h3>
          <p style={{ fontSize: 28, margin: 0 }}>{stats.completed}</p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #dc2626' }}>
          <h3>Overdue</h3>
          <p style={{ fontSize: 28, margin: 0 }}>{stats.overdue}</p>
        </div>
      </div>

      <div className="grid grid-2" style={{ gap: 20 }}>
        <div className="card">
          <h2>My Tasks</h2>
          {myTasks.length === 0 ? (
            <p>No assigned tasks.</p>
          ) : (
            <ul style={{ paddingLeft: 20 }}>
              {myTasks.slice(0, 6).map((task) => (
                <li key={task._id} style={{ marginBottom: 10 }}>
                  <strong>{task.title}</strong> — <span className={`badge ${task.status}`}>{task.status.replace('_', ' ')}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card" style={{ background: '#fef3c7' }}>
          <h2>Overdue Tasks</h2>
          {tasks.filter((task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done').length === 0 ? (
            <p>No overdue tasks.</p>
          ) : (
            <ul style={{ paddingLeft: 20 }}>
              {tasks.filter((task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done').slice(0, 5).map((task) => (
                <li key={task._id} style={{ marginBottom: 10 }}>
                  <strong>{task.title}</strong> — Due {new Date(task.dueDate).toLocaleDateString()}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <h2>Projects</h2>
        <div className="grid grid-3" style={{ marginTop: 12 }}>
          {projectProgress.map((project) => (
            <div key={project._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{project.name}</h3>
                <span className="badge" style={{ background: project.color }}>{project.color}</span>
              </div>
              <p>{project.description || 'No description provided.'}</p>
              <div style={{ height: 8, background: '#e5e7eb', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: project.total ? `${(project.done / project.total) * 100}%` : '0%', height: '100%', background: project.color }} />
              </div>
              <p style={{ marginTop: 8 }}>{project.done} / {project.total} completed</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
