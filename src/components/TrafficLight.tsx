import { Edit3 } from 'lucide-react';

interface TrafficLightProps {
  dueDate: string;
  onEdit: () => void;
}

export default function TrafficLight({ dueDate, onEdit }: TrafficLightProps) {
  const calculateDaysLeft = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysLeft = calculateDaysLeft();

  // Determine which light should be on
  const getActiveLight = () => {
    if (daysLeft < 0) return 'red'; // Overdue
    if (daysLeft <= 2) return 'red'; // High urgency
    if (daysLeft <= 7) return 'yellow'; // Medium urgency
    return 'green'; // Low urgency
  };

  const activeLight = getActiveLight();

  const getDaysLeftText = () => {
    if (daysLeft < 0) return `${Math.abs(daysLeft)}d overdue`;
    if (daysLeft === 0) return 'Today';
    if (daysLeft === 1) return 'Tomorrow';
    return `${daysLeft} days`;
  };

  const getStatusText = () => {
    if (daysLeft < 0) return 'Overdue';
    if (daysLeft === 0) return 'Due Today';
    if (daysLeft === 1) return 'Due Tomorrow';
    return 'Due';
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        {/* Traffic Light Container */}
        <div className="bg-gray-800 rounded-full p-2 w-16 shadow-lg">
          <div className="flex flex-col gap-1.5 items-center">
            {/* Red Light */}
            <div 
              className={`w-10 h-10 rounded-full transition-all ${
                activeLight === 'red' 
                  ? 'bg-red-500 shadow-lg shadow-red-500/50' 
                  : 'bg-gray-600'
              }`}
            />
            {/* Yellow Light */}
            <div 
              className={`w-10 h-10 rounded-full transition-all ${
                activeLight === 'yellow' 
                  ? 'bg-yellow-400 shadow-lg shadow-yellow-400/50' 
                  : 'bg-gray-600'
              }`}
            />
            {/* Green Light */}
            <div 
              className={`w-10 h-10 rounded-full transition-all ${
                activeLight === 'green' 
                  ? 'bg-green-500 shadow-lg shadow-green-500/50' 
                  : 'bg-gray-600'
              }`}
            />
          </div>
        </div>
        
        {/* Edit Button */}
        <button
          onClick={onEdit}
          className="absolute -bottom-1 -right-1 bg-white p-2 rounded-full shadow-md hover:bg-gray-50 transition-colors border border-gray-200"
          title="Edit assignment"
        >
          <Edit3 className="w-3.5 h-3.5 text-gray-700" />
        </button>
      </div>
      
      {/* Status Text */}
      <div className="text-center">
        <div className="text-xs text-gray-700">{getStatusText()}</div>
        <div className="text-xs text-gray-600">{getDaysLeftText()}</div>
      </div>
    </div>
  );
}