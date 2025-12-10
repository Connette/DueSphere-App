import { useState } from 'react';
import type { Assignment } from '../App';
import { X } from 'lucide-react';

interface AddAssignmentModalProps {
  onClose: () => void;
  onAdd: (assignment: Omit<Assignment, 'id'>) => void;
  theme?: 'light' | 'dark';
}

export default function AddAssignmentModal({ onClose, onAdd, theme = 'light' }: AddAssignmentModalProps) {
  const [formData, setFormData] = useState({
    subject: '',
    title: '',
    dueDate: '',
    status: 'pending' as Assignment['status']
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.subject && formData.title && formData.dueDate) {
      onAdd(formData);
      onClose();
    }
  };

  const bgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';
  const labelClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-700';
  const borderClass = theme === 'dark' ? 'border-gray-600' : 'border-gray-300';
  const inputBgClass = theme === 'dark' ? 'bg-gray-700 text-white' : 'bg-white';
  const hoverClass = theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={`${bgClass} rounded-2xl shadow-2xl max-w-md w-full p-6`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={textClass}>Add New Assignment</h2>
          <button
            onClick={onClose}
            className={`p-2 ${hoverClass} rounded-lg transition-colors`}
          >
            <X className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block ${labelClass} mb-2`}>Subject</label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className={`w-full px-4 py-2 border ${borderClass} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBgClass}`}
              placeholder="e.g., Mathematics"
              required
            />
          </div>

          <div>
            <label className={`block ${labelClass} mb-2`}>Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={`w-full px-4 py-2 border ${borderClass} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBgClass}`}
              placeholder="e.g., Chapter 5 Problem Set"
              required
            />
          </div>

          <div>
            <label className={`block ${labelClass} mb-2`}>Due Date</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              className={`w-full px-4 py-2 border ${borderClass} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBgClass}`}
              required
            />
          </div>

          <div>
            <label className={`block ${labelClass} mb-2`}>Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as Assignment['status'] })}
              className={`w-full px-4 py-2 border ${borderClass} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBgClass}`}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 px-4 py-2 border ${borderClass} ${labelClass} rounded-lg ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
            >
              Add Assignment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
