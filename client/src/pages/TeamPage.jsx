import { useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { DataContext } from '../context/DataContext';

const TeamPage = () => {
  const { user } = useContext(AuthContext);
  const { users, tasks, projects } = useContext(DataContext);

  const stats = useMemo(() => {
    return users.map((member) => {
      const assigned = tasks.filter((task) => task.assignee?._id === member._id).length;
      const created = tasks.filter((task) => task.createdBy?._id === member._id).length;
      const memberProjects = projects.filter((project) =>
        project.owner?._id === member._id || project.members?.some((m) => m._id === member._id)
      );
      return { ...member, assigned, created, memberProjects };
    });
  }, [users, tasks, projects]);

  return (
    <div>
      <h1 className="page-title">Team</h1>
      <div className="grid grid-3" style={{ gap: 16 }}>
        {stats.map((member) => (
          <div key={member._id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="avatar">{member.name.charAt(0)}</span>
              <div>
                <h3>{member.name}</h3>
                <p style={{ margin: 0 }}>{member.role}</p>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <p><strong>Assigned tasks:</strong> {member.assigned}</p>
              <p><strong>Created tasks:</strong> {member.created}</p>
            </div>
            <div style={{ marginTop: 16 }}>
              <h4>Projects</h4>
              {member.memberProjects.length === 0 ? (
                <p>No projects yet.</p>
              ) : (
                <ul style={{ paddingLeft: 20 }}>
                  {member.memberProjects.slice(0, 4).map((project) => (
                    <li key={project._id}>{project.name}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeamPage;
