import { useState, useEffect } from 'react';
import type { Assignment } from '../App';
import type { UserData } from '../App';
import Navigation from './Navigation';
import AssignmentCard from './AssignmentCard';
import AddAssignmentModal from './AddAssignmentModal';
import Filters from './Filters';
import FoldersPage from './FoldersPage';
import NotificationsPage from './NotificationsPage';
import NotificationPermissionModal from './NotificationPermissionModal';
import ProfileSection from './ProfileSection';
import logo from 'figma:asset/b6683a5a59fc9984056f887a19dc922f1a72ae16.png';
import { Sun, Moon, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface HomePageProps {
  assignments: Assignment[];
  onAddAssignment: (assignment: Omit<Assignment, 'id'>) => void;
  onUpdateAssignment: (id: string, updates: Partial<Assignment>) => void;
  onDeleteAssignment: (id: string) => void;
  onLogOff: () => void;
  currentPage: string;
  onNavigate: (page: 'home' | 'folders' | 'notifications') => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  user: UserData | null;
  onRefresh?: () => Promise<void>;
}

export default function HomePage({
  assignments,
  onAddAssignment,
  onUpdateAssignment,
  onDeleteAssignment,
  onLogOff,
  currentPage,
  onNavigate,
  theme,
  onThemeToggle,
  user,
  onRefresh
}: HomePageProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Handle refresh
  const handleRefresh = async () => {
    if (!onRefresh || isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Check if notifications permission has been requested
  useEffect(() => {
    const hasAskedPermission = localStorage.getItem('notificationPermissionAsked');
    if (!hasAskedPermission && assignments.length > 0) {
      setShowNotificationModal(true);
    }
  }, [assignments.length]);

  // Get unique subjects
  const subjects = ['all', ...new Set(
    assignments
      .filter(a => a != null && a.subject != null)
      .map(a => a.subject)
  )];

  // Filter assignments
  const filteredAssignments = assignments.filter(assignment => {
    if (!assignment || !assignment.subject) return false;
    const statusMatch = statusFilter === 'all' || assignment.status === statusFilter;
    const subjectMatch = subjectFilter === 'all' || assignment.subject === subjectFilter;
    return statusMatch && subjectMatch;
  });

  // Sort assignments by due date (earliest first) - hierarchical order
  const sortedAssignments = [...filteredAssignments].sort((a, b) => {
    const dateA = new Date(a.dueDate).getTime();
    const dateB = new Date(b.dueDate).getTime();
    return dateA - dateB;
  });

  const bgClass = theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';
  const textSecondaryClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';
  const cardBgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const borderClass = theme === 'dark' ? 'border-gray-700' : 'border-gray-200';

  const renderContent = () => {
    if (currentPage === 'folders') {
      return (
        <FoldersPage 
          assignments={assignments} 
          theme={theme} 
          logo={logo}
          onThemeToggle={onThemeToggle}
          user={user}
        />
      );
    }

    if (currentPage === 'notifications') {
      return (
        <NotificationsPage 
          assignments={assignments} 
          theme={theme}
          logo={logo}
          onThemeToggle={onThemeToggle}
          user={user}
        />
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Profile Section */}
        {user && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <ProfileSection userName={user.name} userEmail={user.email} theme={theme} />
          </motion.div>
        )}

        <div className="flex items-center justify-between mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className={textClass + " mb-1"}>My Assignments</h1>
            <p className={textSecondaryClass}>
              {filteredAssignments.length} {filteredAssignments.length === 1 ? 'assignment' : 'assignments'}
            </p>
          </motion.div>
          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            {onRefresh && (
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`p-2 rounded-lg ${cardBgClass} ${borderClass} border transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed`}
                title="Refresh assignments from database"
              >
                <RefreshCw className={`w-5 h-5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
            )}
            <button
              onClick={onThemeToggle}
              className={`p-2 rounded-lg ${cardBgClass} ${borderClass} border transition-all hover:scale-105`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-gray-700" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-400" />
              )}
            </button>
            <img src={logo} alt="DueSphere Logo" className="w-16 h-16 rounded-lg" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Filters
            statusFilter={statusFilter}
            subjectFilter={subjectFilter}
            subjects={subjects}
            onStatusChange={setStatusFilter}
            onSubjectChange={setSubjectFilter}
            theme={theme}
          />
        </motion.div>

        <motion.div 
          className="space-y-4 mb-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {filteredAssignments.length === 0 ? (
            <div className={`text-center py-12 ${cardBgClass} rounded-lg`}>
              <p className={textSecondaryClass}>No assignments found. Add your first assignment!</p>
            </div>
          ) : (
            sortedAssignments.map((assignment, index) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
              >
                <AssignmentCard
                  assignment={assignment}
                  onUpdate={onUpdateAssignment}
                  onDelete={onDeleteAssignment}
                  theme={theme}
                />
              </motion.div>
            ))
          )}
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className={`min-h-screen ${bgClass} pb-28`}>
      <div className="max-w-4xl mx-auto p-4 w-full">
        {renderContent()}
      </div>

      {/* Footer above navigation */}
      <div className={`fixed bottom-18 left-0 right-0 ${cardBgClass} ${borderClass} border-t py-3 text-center z-10`}>
        <p className={textSecondaryClass + " text-sm"}>VN CC103 Project @ 2025</p>
      </div>

      <Navigation
        currentPage={currentPage}
        onNavigate={onNavigate}
        onAddClick={() => setShowAddModal(true)}
        onLogOff={onLogOff}
        theme={theme}
      />

      {showAddModal && (
        <AddAssignmentModal
          onClose={() => setShowAddModal(false)}
          onAdd={onAddAssignment}
          theme={theme}
        />
      )}

      {showNotificationModal && (
        <NotificationPermissionModal
          onClose={() => {
            setShowNotificationModal(false);
            localStorage.setItem('notificationPermissionAsked', 'true');
          }}
        />
      )}
    </div>
  );
}