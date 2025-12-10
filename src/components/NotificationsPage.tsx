import { Bell, AlertCircle, Clock, CheckCircle, Sun, Moon, Settings } from 'lucide-react';
import type { Assignment } from '../App';
import type { UserData } from '../App';
import { motion } from 'motion/react';
import { useState } from 'react';
import NotificationSettingsModal from './NotificationSettingsModal';
import ProfileSection from './ProfileSection';

interface NotificationsPageProps {
  assignments: Assignment[];
  theme?: 'light' | 'dark';
  logo?: string;
  onThemeToggle?: () => void;
  user?: UserData | null;
}

export default function NotificationsPage({ assignments, theme = 'light', logo, onThemeToggle, user }: NotificationsPageProps) {
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const calculateDaysLeft = (dueDate: string) => {
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Categorize assignments (filter out null/invalid assignments)
  const validAssignments = assignments.filter(a => a != null && a.dueDate != null && a.status != null);
  
  const overdueAssignments = validAssignments.filter(
    a => calculateDaysLeft(a.dueDate) < 0 && a.status !== 'completed'
  );
  const dueTodayAssignments = validAssignments.filter(
    a => calculateDaysLeft(a.dueDate) === 0 && a.status !== 'completed'
  );
  const dueSoonAssignments = validAssignments.filter(
    a => {
      const days = calculateDaysLeft(a.dueDate);
      return days > 0 && days <= 3 && a.status !== 'completed';
    }
  );
  const recentlyCompletedAssignments = validAssignments.filter(
    a => a.status === 'completed'
  ).slice(0, 5);

  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';
  const textSecondaryClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';
  const bgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const cardBgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const borderClass = theme === 'dark' ? 'border-gray-700' : 'border-gray-100';
  const emptyBgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50';

  const NotificationCard = ({ 
    icon: Icon, 
    title, 
    items, 
    iconColor, 
    bgColor 
  }: { 
    icon: any; 
    title: string; 
    items: Assignment[]; 
    iconColor: string; 
    bgColor: string;
  }) => {
    if (items.length === 0) return null;

    return (
      <div className={`${bgClass} rounded-lg shadow-md overflow-hidden`}>
        <div className={`${bgColor} p-4 flex items-center gap-3`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
          <div>
            <h3 className="text-gray-800">{title}</h3>
            <p className="text-gray-600 text-sm">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
          </div>
        </div>
        <div className="p-4 space-y-3">
          {items.map(assignment => (
            <div key={assignment.id} className={`flex items-start gap-3 pb-3 border-b ${borderClass} last:border-0 last:pb-0`}>
              <div className="flex-1">
                <p className={textClass}>{assignment.title}</p>
                <p className={textSecondaryClass + " text-sm mt-1"}>{assignment.subject}</p>
              </div>
              <div className={`text-right text-sm ${textSecondaryClass}`}>
                {new Date(assignment.dueDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const totalNotifications = 
    overdueAssignments.length + 
    dueTodayAssignments.length + 
    dueSoonAssignments.length;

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
          <h1 className={`${textClass} mb-1`}>Notifications</h1>
          <p className={textSecondaryClass}>
            {totalNotifications} active {totalNotifications === 1 ? 'notification' : 'notifications'}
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
              onClick={() => setShowSettingsModal(true)}
              className={`p-2 rounded-lg ${cardBgClass} ${borderClass} border transition-all hover:scale-105`}
              title="Notification Settings"
            >
              <Settings className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`} />
            </button>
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

      {totalNotifications === 0 && recentlyCompletedAssignments.length === 0 ? (
        <motion.div 
          className={`text-center py-12 ${emptyBgClass} rounded-lg`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Bell className={`w-16 h-16 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} mx-auto mb-4`} />
          <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No notifications at the moment!</p>
          <p className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} text-sm mt-2`}>You're all caught up!</p>
        </motion.div>
      ) : (
        <motion.div 
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            <NotificationCard
              icon={AlertCircle}
              title="Overdue"
              items={overdueAssignments}
              iconColor="text-red-600"
              bgColor="bg-red-50"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <NotificationCard
              icon={Clock}
              title="Due Today"
              items={dueTodayAssignments}
              iconColor="text-orange-600"
              bgColor="bg-orange-50"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
          >
            <NotificationCard
              icon={Bell}
              title="Due Soon (Within 3 Days)"
              items={dueSoonAssignments}
              iconColor="text-yellow-600"
              bgColor="bg-yellow-50"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <NotificationCard
              icon={CheckCircle}
              title="Recently Completed"
              items={recentlyCompletedAssignments}
              iconColor="text-green-600"
              bgColor="bg-green-50"
            />
          </motion.div>
        </motion.div>
      )}

      {showSettingsModal && (
        <NotificationSettingsModal
          onClose={() => setShowSettingsModal(false)}
        />
      )}
    </motion.div>
  );
}