import { useState } from 'react';
import type { Assignment } from '../App';
import TrafficLight from './TrafficLight';
import EditAssignmentModal from './EditAssignmentModal';
import { Trash2, Edit } from 'lucide-react';

interface AssignmentCardProps {
  assignment: Assignment;
  onUpdate: (id: string, updates: Partial<Assignment>) => void;
  onDelete: (id: string) => void;
  theme?: 'light' | 'dark';
}

export default function AssignmentCard({ assignment, onUpdate, onDelete, theme = 'light' }: AssignmentCardProps) {
  const [showEditModal, setShowEditModal] = useState(false);

  const bgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';
  const textSecondaryClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in-progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return 'Pending';
    }
  };

  return (
    <>
      <div className={`${bgClass} rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow`}>
        <div className="flex items-start gap-4">
          <TrafficLight
            dueDate={assignment.dueDate}
            onEdit={() => setShowEditModal(true)}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1">
                <h3 className={`${textClass} mb-1`}>{assignment.title}</h3>
                <p className={textSecondaryClass}>{assignment.subject}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${getStatusColor(assignment.status)}`}>
                {getStatusLabel(assignment.status)}
              </span>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className={textSecondaryClass}>
                Due: {new Date(assignment.dueDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowEditModal(true)}
                  className={`p-2 text-blue-600 ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-blue-50'} rounded-lg transition-colors`}
                  title="Edit assignment"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to delete this assignment?')) {
                      onDelete(assignment.id);
                    }
                  }}
                  className={`p-2 text-red-600 ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-red-50'} rounded-lg transition-colors`}
                  title="Delete assignment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEditModal && (
        <EditAssignmentModal
          assignment={assignment}
          onClose={() => setShowEditModal(false)}
          onUpdate={onUpdate}
          theme={theme}
        />
      )}
    </>
  );
}
