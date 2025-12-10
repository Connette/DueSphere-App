import { FolderOpen, Sun, Moon } from 'lucide-react';
import type { Assignment } from '../App';
import type { UserData } from '../App';
import { motion } from 'motion/react';
import ProfileSection from './ProfileSection';

interface FoldersPageProps {
  assignments: Assignment[];
  theme?: 'light' | 'dark';
  logo?: string;
  onThemeToggle?: () => void;
  user?: UserData | null;
}

export default function FoldersPage({ assignments, theme = 'light', logo, onThemeToggle, user }: FoldersPageProps) {
  // Group assignments by subject (filter out null/invalid assignments)
  const folders = assignments
    .filter(assignment => assignment != null && assignment.subject != null)
    .reduce((acc, assignment) => {
      if (!acc[assignment.subject]) {
        acc[assignment.subject] = [];
      }
      acc[assignment.subject].push(assignment);
      return acc;
    }, {} as Record<string, Assignment[]>);

  const subjectColors = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-pink-500 to-pink-600',
    'from-green-500 to-green-600',
    'from-orange-500 to-orange-600',
    'from-red-500 to-red-600',
  ];

  const getColorForSubject = (subject: string, index: number) => {
    return subjectColors[index % subjectColors.length];
  };

  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';
  const textSecondaryClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';
  const bgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const cardBgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const borderClass = theme === 'dark' ? 'border-gray-700' : 'border-gray-200';
  const emptyBgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50';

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
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h1 className={`${textClass} mb-1`}>Folders</h1>
          <p className={textSecondaryClass}>
            {Object.keys(folders).length} {Object.keys(folders).length === 1 ? 'subject' : 'subjects'}
          </p>
        </motion.div>
        {logo && onThemeToggle && (
          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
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
        )}
      </div>

      {Object.keys(folders).length === 0 ? (
        <motion.div 
          className={`text-center py-12 ${emptyBgClass} rounded-lg`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <FolderOpen className={`w-16 h-16 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} mx-auto mb-4`} />
          <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No folders yet. Add assignments to create folders!</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(folders)
            .sort(([subjectA], [subjectB]) => subjectA.localeCompare(subjectB))
            .map(([subject, subjectAssignments], index) => {
            const pendingCount = subjectAssignments.filter(a => a.status === 'pending').length;
            const inProgressCount = subjectAssignments.filter(a => a.status === 'in-progress').length;
            const completedCount = subjectAssignments.filter(a => a.status === 'completed').length;

            return (
              <motion.div
                key={subject}
                className={`${bgClass} rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
              >
                <div className={`bg-gradient-to-r ${getColorForSubject(subject, index)} p-4`}>
                  <div className="flex items-center gap-3 text-white">
                    <FolderOpen className="w-8 h-8" />
                    <div>
                      <h3 className="text-white">{subject}</h3>
                      <p className="text-white text-opacity-90 text-sm">
                        {subjectAssignments.length} {subjectAssignments.length === 1 ? 'assignment' : 'assignments'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <div className="space-y-2">
                    {pendingCount > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className={textSecondaryClass}>Pending</span>
                        <span className={`px-2 py-1 ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'} rounded`}>
                          {pendingCount}
                        </span>
                      </div>
                    )}
                    {inProgressCount > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className={textSecondaryClass}>In Progress</span>
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
                          {inProgressCount}
                        </span>
                      </div>
                    )}
                    {completedCount > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className={textSecondaryClass}>Completed</span>
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
                          {completedCount}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className={`mt-4 pt-4 border-t ${borderClass}`}>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Recent assignments:</p>
                    <div className="mt-2 space-y-1">
                      {subjectAssignments.slice(0, 3).map(assignment => (
                        <div key={assignment.id} className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} truncate`}>
                          • {assignment.title}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}