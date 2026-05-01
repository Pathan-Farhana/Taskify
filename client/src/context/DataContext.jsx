import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';
import { AuthContext } from './AuthContext';

export const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProjects = useCallback(async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchTasks = useCallback(async (params = {}) => {
    try {
      const { data } = await api.get('/tasks', { params });
      setTasks(data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchProjects(), fetchTasks(), fetchUsers()]);
    setLoading(false);
  }, [fetchProjects, fetchTasks, fetchUsers]);

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [refreshData, user]);

  const value = useMemo(
    () => ({ tasks, projects, users, loading, fetchProjects, fetchTasks, fetchUsers, refreshData, setTasks, setProjects }),
    [tasks, projects, users, loading, fetchProjects, fetchTasks, fetchUsers, refreshData]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
