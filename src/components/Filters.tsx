import { Filter } from 'lucide-react';

interface FiltersProps {
  statusFilter: string;
  subjectFilter: string;
  subjects: string[];
  onStatusChange: (status: string) => void;
  onSubjectChange: (subject: string) => void;
  theme?: 'light' | 'dark';
}

export default function Filters({
  statusFilter,
  subjectFilter,
  subjects,
  onStatusChange,
  onSubjectChange,
  theme = 'light'
}: FiltersProps) {
  const bgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';
  const labelClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-700';
  const borderClass = theme === 'dark' ? 'border-gray-600' : 'border-gray-300';
  const inputBgClass = theme === 'dark' ? 'bg-gray-700 text-white' : 'bg-white';

  return (
    <div className={`${bgClass} rounded-lg shadow-md p-4 mb-6`}>
      <div className="flex items-center gap-2 mb-4">
        <Filter className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`} />
        <h3 className={textClass}>Filters</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={`block ${labelClass} mb-2`}>Status</label>
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className={`w-full px-4 py-2 border ${borderClass} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBgClass}`}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div>
          <label className={`block ${labelClass} mb-2`}>Subject</label>
          <select
            value={subjectFilter}
            onChange={(e) => onSubjectChange(e.target.value)}
            className={`w-full px-4 py-2 border ${borderClass} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBgClass}`}
          >
            {subjects.map(subject => (
              <option key={subject} value={subject}>
                {subject === 'all' ? 'All Subjects' : subject}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
