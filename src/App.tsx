import { useState, useEffect } from 'react';
import WelcomePage from './components/WelcomePage';
import AuthPage from './components/AuthPage';
import HomePage from './components/HomePage';
import * as api from './utils/api';

export type Assignment = {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed';
  userId?: string;
};

export type UserData = {
  id?: string;
  name: string;
  email: string;
};

const STORAGE_KEY = 'dueSphere_assignments';
const USER_STORAGE_KEY = 'dueSphere_user';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'welcome' | 'auth' | 'home' | 'folders' | 'notifications'>('welcome');
  const [user, setUser] = useState<UserData | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [useLocalStorage, setUseLocalStorage] = useState(false);

  // Load assignments from localStorage if needed
  const loadFromLocalStorage = (userEmail: string) => {
    try {
      const stored = localStorage.getItem(`assignments_${userEmail}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
    return [];
  };

  // Save assignments to localStorage
  const saveToLocalStorage = (userEmail: string, assignments: Assignment[]) => {
    try {
      localStorage.setItem(`assignments_${userEmail}`, JSON.stringify(assignments));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log('Checking for existing session...');
        const session = await api.checkSession();
        if (session) {
          console.log('Session found for user:', session.user.email);
          setUser(session.user);
          setAccessToken(session.accessToken);
          setCurrentPage('home');
          
          // Try to load assignments from database first
          try {
            console.log('Loading assignments from database...');
            const dbAssignments = await api.getAssignments();
            console.log('Assignments loaded from database:', dbAssignments.length, 'assignments');
            
            if (Array.isArray(dbAssignments) && dbAssignments.length > 0) {
              // Database has data, use it
              setAssignments(dbAssignments);
              saveToLocalStorage(session.user.email, dbAssignments);
            } else {
              // Database is empty, try localStorage
              console.log('Database empty, checking localStorage...');
              const localAssignments = loadFromLocalStorage(session.user.email);
              if (localAssignments.length > 0) {
                console.log('Found', localAssignments.length, 'assignments in localStorage');
                setAssignments(localAssignments);
              } else {
                setAssignments([]);
              }
            }
          } catch (error) {
            console.error('Error loading assignments from database:', error);
            // On error, fall back to localStorage
            const localAssignments = loadFromLocalStorage(session.user.email);
            console.log('Using localStorage fallback:', localAssignments.length, 'assignments');
            setAssignments(localAssignments);
          }
        } else {
          console.log('No active session found');
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleGetStarted = () => {
    setCurrentPage('auth');
  };

  const handleLogin = async (userData: UserData) => {
    console.log('User logged in:', userData);
    setUser(userData);
    
    // Small delay to ensure session is fully established
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Try loading assignments from database first, fallback to localStorage
    try {
      console.log('Loading assignments for user:', userData.email);
      const dbAssignments = await api.getAssignments();
      console.log('Assignments loaded from database:', dbAssignments);
      
      if (Array.isArray(dbAssignments) && dbAssignments.length > 0) {
        setAssignments(dbAssignments);
        saveToLocalStorage(userData.email, dbAssignments);
        console.log('Set assignments from database:', dbAssignments.length, 'assignments');
      } else {
        // Try localStorage
        const localAssignments = loadFromLocalStorage(userData.email);
        setAssignments(localAssignments);
        console.log('Set assignments from localStorage:', localAssignments.length, 'assignments');
      }
    } catch (error) {
      console.error('Error loading assignments after login:', error);
      // Fall back to localStorage
      const localAssignments = loadFromLocalStorage(userData.email);
      setAssignments(localAssignments);
      console.log('Using localStorage fallback:', localAssignments.length, 'assignments');
    }
    
    setCurrentPage('home');
  };

  const handleBackToWelcome = () => {
    setCurrentPage('welcome');
  };

  const handleLogOff = async () => {
    // Confirmation dialog
    if (!confirm('Are you sure you want to log off? You will need to sign in again to access your assignments.')) {
      return;
    }

    try {
      await api.signOut();
      setUser(null);
      setAccessToken(null);
      setAssignments([]);
      setCurrentPage('welcome');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleAddAssignment = async (assignment: Omit<Assignment, 'id'>) => {
    try {
      const newAssignment = await api.createAssignment(assignment);
      const updatedAssignments = [...assignments, newAssignment];
      setAssignments(updatedAssignments);
      
      // Save to localStorage
      if (user?.email) {
        saveToLocalStorage(user.email, updatedAssignments);
      }
    } catch (error) {
      console.error('Error adding assignment:', error);
      alert('Failed to add assignment. Please try again.');
    }
  };

  const handleUpdateAssignment = async (id: string, updates: Partial<Assignment>) => {
    try {
      const updatedAssignment = await api.updateAssignment(id, updates);
      const updatedAssignments = assignments.map(a => 
        a.id === id ? updatedAssignment : a
      );
      setAssignments(updatedAssignments);
      
      // Save to localStorage
      if (user?.email) {
        saveToLocalStorage(user.email, updatedAssignments);
      }
    } catch (error) {
      console.error('Error updating assignment:', error);
      alert('Failed to update assignment. Please try again.');
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    // Find the assignment to get its title for the confirmation
    const assignment = assignments.find(a => a.id === id);
    const assignmentTitle = assignment?.title || 'this assignment';

    // Confirmation dialog
    if (!confirm(`Are you sure you want to delete \"${assignmentTitle}\"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.deleteAssignment(id);
      const updatedAssignments = assignments.filter(a => a.id !== id);
      setAssignments(updatedAssignments);
      
      // Save to localStorage
      if (user?.email) {
        saveToLocalStorage(user.email, updatedAssignments);
      }
    } catch (error) {
      console.error('Error deleting assignment:', error);
      alert('Failed to delete assignment. Please try again.');
    }
  };

  const handleRefresh = async () => {
    if (!user?.email) return;
    
    try {
      console.log('Manually refreshing assignments from database...');
      const dbAssignments = await api.getAssignments();
      console.log('Refreshed assignments from database:', dbAssignments.length, 'assignments');
      
      if (Array.isArray(dbAssignments) && dbAssignments.length > 0) {
        // Database has assignments, use them
        setAssignments(dbAssignments);
        saveToLocalStorage(user.email, dbAssignments);
      } else {
        // Database is empty, keep current localStorage data
        console.log('Database returned empty, keeping localStorage data');
        const localAssignments = loadFromLocalStorage(user.email);
        setAssignments(localAssignments);
      }
    } catch (error) {
      console.error('Error refreshing assignments:', error);
      // On error, keep current localStorage data
      const localAssignments = loadFromLocalStorage(user.email);
      setAssignments(localAssignments);
      console.log('Refresh error, using localStorage:', localAssignments.length, 'assignments');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (currentPage === 'welcome') {
    return <WelcomePage onGetStarted={handleGetStarted} />;
  }

  if (currentPage === 'auth') {
    return <AuthPage onLogin={handleLogin} onBack={handleBackToWelcome} />;
  }

  return (
    <HomePage
      assignments={assignments}
      onAddAssignment={handleAddAssignment}
      onUpdateAssignment={handleUpdateAssignment}
      onDeleteAssignment={handleDeleteAssignment}
      onLogOff={handleLogOff}
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      theme={theme}
      onThemeToggle={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      user={user}
      onRefresh={handleRefresh}
    />
  );
}