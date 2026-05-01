import { useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { DataContext } from '../context/DataContext';

const ProjectModal = ({ open, onClose, users, project, onSuccess }) => {
  const [form, setForm] = useState({
    name: project?.name || '',
    description: project?.description || '',
    color: project?.color || '#3b82f6',
    memberIds: project?.members?.map((m) => m._id) || [],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (project) {
      setForm({
        name: project.name || '',
        description: project.description || '',
        color: project.color || '#3b82f6',
        memberIds: project.members?.map((m) => m._id) || [],
      });
    }
  }, [project]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value, type, selectedOptions } = e.target;
    if (name === 'memberIds') {
      const values = Array.from(selectedOptions).map((option) => option.value);
      setForm((prev) => ({ ...prev, memberIds: values }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name) {
      return setError('Project name is required');
    }
    try {
      if (project) {
        await api.put(`/projects/${project._id}`, form);
      } else {
        await api.post('/projects', form);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save project');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{project ? 'Edit Project' : 'New Project'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Name</label>
            <input className="input" name="name" value={form.name} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea className="textarea" name="description" value={form.description} onChange={handleChange} rows="4" />
          </div>
          <div className="field">
            <label>Color</label>
            <input className="input" name="color" type="color" value={form.color} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Members</label>
            <select className="select" name="memberIds" value={form.memberIds} onChange={handleChange} multiple>
              {users.map((user) => (
                <option key={user._id} value={user._id}>{user.name}</option>
              ))}
            </select>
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

const ProjectsPage = () => {
  const { user } = useContext(AuthContext);
  const { projects, users, fetchProjects, tasks } = useContext(DataContext);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [detailId, setDetailId] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const projectMetrics = useMemo(() => {
    return projects.map((project) => {
      const projectTasks = tasks.filter((task) => task.project?._id === project._id);
      const completed = projectTasks.filter((task) => task.status === 'done').length;
      const total = projectTasks.length;
      return { ...project, completed, total };
    });
  }, [projects, tasks]);

  const handleDelete = async (project) => {
    if (!window.confirm('Delete this project and all tasks?')) return;
    try {
      await api.delete(`/projects/${project._id}`);
      fetchProjects();
    } catch (error) {
      console.error(error);
    }
  };

  const canEdit = (project) => user.role === 'admin' || project.owner?._id === user.id;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 className="page-title">Projects</h1>
        {user.role === 'admin' && <button className="button" onClick={() => { setActiveProject(null); setModalOpen(true); }}>New Project</button>}
      </div>

      <div className="grid grid-3" style={{ gap: 16 }}>
        {projectMetrics.map((project) => (
          <div key={project._id} className="card" style={{ borderTop: `4px solid ${project.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h3>{project.name}</h3>
                <p>{project.description || 'No description yet.'}</p>
              </div>
              <button className="button secondary" onClick={() => setDetailId(project._id)}>View</button>
            </div>
            <div style={{ height: 8, background: '#e5e7eb', borderRadius: 999, margin: '14px 0', overflow: 'hidden' }}>
              <div style={{ width: project.total ? `${(project.completed / project.total) * 100}%` : '0%', height: '100%', background: project.color }} />
            </div>
            <p>{project.completed} / {project.total} complete</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
              {project.members?.slice(0, 3).map((member) => (
                <span key={member._id} className="avatar">{member.name.charAt(0)}</span>
              ))}
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
              {canEdit(project) && <button className="button secondary" onClick={() => { setActiveProject(project); setModalOpen(true); }}>Edit</button>}
              {user.role === 'admin' && <button className="button secondary" onClick={() => handleDelete(project)}>Delete</button>}
            </div>
          </div>
        ))}
      </div>

      {detailId && (
        <div className="card" style={{ marginTop: 24 }}>
          <button className="button secondary" onClick={() => setDetailId(null)} style={{ marginBottom: 16 }}>Close details</button>
          {(() => {
            const project = projects.find((item) => item._id === detailId);
            if (!project) return <p>Project not found.</p>;
            const projectTasks = tasks.filter((task) => task.project?._id === project._id);
            return (
              <>
                <h2>{project.name}</h2>
                <p>{project.description}</p>
                <div style={{ marginTop: 16 }}>
                  <h3>Tasks</h3>
                  {projectTasks.length === 0 ? <p>No tasks for this project.</p> : (
                    <ul style={{ paddingLeft: 20 }}>
                      {projectTasks.map((task) => (
                        <li key={task._id}>{task.title} — {task.status.replace('_', ' ')}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div style={{ marginTop: 16 }}>
                  <h3>Team</h3>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {project.members?.map((member) => (
                      <div key={member._id} style={{ padding: 10, background: '#f3f4f6', borderRadius: 12 }}>
                        <p>{member.name}</p>
                        <p style={{ fontSize: 12 }}>{member.role}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      <ProjectModal open={modalOpen} onClose={() => setModalOpen(false)} users={users} project={activeProject} onSuccess={fetchProjects} />
    </div>
  );
};

export default ProjectsPage;
