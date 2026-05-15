// ─────────────────────────────────────────────────────────────────────────────
// AppContext – Global State
// Uses React Context + useReducer. In a real app you'd swap the reducer
// actions for API calls to your backend service.
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useContext, useReducer, useEffect } from 'react';
import {
  INITIAL_TASKS,
  INITIAL_BUGS,
  INITIAL_ACTIVITY,
  TEAM_MEMBERS,
} from '../data/mockData';

// ── Initial State ─────────────────────────────────────────────────────────────
const initialState = {
  tasks: INITIAL_TASKS,
  bugs: INITIAL_BUGS,
  activity: INITIAL_ACTIVITY,
  teamMembers: TEAM_MEMBERS,
  theme: 'dark',           // 'dark' | 'light'
  activeView: 'dashboard', // which page is visible
  filters: {
    priority: 'all',
    status: 'all',
    severity: 'all',
    search: '',
  },
  isLoading: false,
  notification: null, // { message, type } for toast
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    case 'SET_THEME':
      return { ...state, theme: action.payload };

    case 'SET_VIEW':
      return { ...state, activeView: action.payload };

    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case 'RESET_FILTERS':
      return { ...state, filters: initialState.filters };

    // Tasks
    case 'ADD_TASK': {
      const task = {
        ...action.payload,
        id: `t${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
        type: 'task',
      };
      const act = {
        id: `a${Date.now()}`,
        user: 'u1',
        action: 'created',
        target: task.title,
        targetId: task.id,
        time: new Date().toISOString(),
        type: 'task',
      };
      return {
        ...state,
        tasks: [task, ...state.tasks],
        activity: [act, ...state.activity],
        notification: { message: `Task "${task.title}" created!`, type: 'success' },
      };
    }

    case 'UPDATE_TASK': {
      const updated = state.tasks.map(t =>
        t.id === action.payload.id ? { ...t, ...action.payload } : t
      );
      const act = {
        id: `a${Date.now()}`,
        user: 'u1',
        action: 'updated',
        target: action.payload.title,
        targetId: action.payload.id,
        time: new Date().toISOString(),
        type: 'task',
      };
      return {
        ...state,
        tasks: updated,
        activity: [act, ...state.activity],
        notification: { message: 'Task updated successfully', type: 'success' },
      };
    }

    case 'DELETE_TASK': {
      const task = state.tasks.find(t => t.id === action.payload);
      const act = {
        id: `a${Date.now()}`,
        user: 'u1',
        action: 'deleted',
        target: task?.title || 'Task',
        targetId: action.payload,
        time: new Date().toISOString(),
        type: 'task',
      };
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload),
        activity: [act, ...state.activity],
        notification: { message: 'Task deleted', type: 'warning' },
      };
    }

    case 'UPDATE_TASK_STATUS': {
      const updated = state.tasks.map(t =>
        t.id === action.payload.id ? { ...t, status: action.payload.status } : t
      );
      const task = state.tasks.find(t => t.id === action.payload.id);
      const act = {
        id: `a${Date.now()}`,
        user: 'u1',
        action: action.payload.status === 'done' ? 'completed' : 'updated',
        target: task?.title || 'Task',
        targetId: action.payload.id,
        time: new Date().toISOString(),
        type: 'task',
      };
      return { ...state, tasks: updated, activity: [act, ...state.activity] };
    }

    // Bugs
    case 'ADD_BUG': {
      const bug = {
        ...action.payload,
        id: `b${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
        type: 'bug',
      };
      const act = {
        id: `a${Date.now()}`,
        user: 'u1',
        action: 'reported',
        target: bug.title,
        targetId: bug.id,
        time: new Date().toISOString(),
        type: 'bug',
      };
      return {
        ...state,
        bugs: [bug, ...state.bugs],
        activity: [act, ...state.activity],
        notification: { message: `Bug "${bug.title}" reported!`, type: 'error' },
      };
    }

    case 'UPDATE_BUG': {
      const updated = state.bugs.map(b =>
        b.id === action.payload.id ? { ...b, ...action.payload } : b
      );
      return {
        ...state,
        bugs: updated,
        notification: { message: 'Bug updated', type: 'success' },
      };
    }

    case 'DELETE_BUG': {
      return {
        ...state,
        bugs: state.bugs.filter(b => b.id !== action.payload),
        notification: { message: 'Bug removed', type: 'warning' },
      };
    }

    case 'CLEAR_NOTIFICATION':
      return { ...state, notification: null };

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Persist theme to localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sprintflow-theme');
    if (saved) dispatch({ type: 'SET_THEME', payload: saved });
  }, []);

  useEffect(() => {
    localStorage.setItem('sprintflow-theme', state.theme);
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  // Auto-dismiss notification after 3 seconds
  useEffect(() => {
    if (state.notification) {
      const t = setTimeout(() => dispatch({ type: 'CLEAR_NOTIFICATION' }), 3000);
      return () => clearTimeout(t);
    }
  }, [state.notification]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

// Convenience hook
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
