import { User } from 'lucide-react';

interface ProfileSectionProps {
  userName: string;
  userEmail: string;
  theme?: 'light' | 'dark';
}

export default function ProfileSection({ userName, userEmail, theme = 'light' }: ProfileSectionProps) {
  const bgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-800';
  const textSecondaryClass = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const borderClass = theme === 'dark' ? 'border-gray-700' : 'border-gray-200';

  // Get initials from name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className={`flex items-center gap-3 p-3 ${bgClass} ${borderClass} border rounded-lg shadow-sm`}>
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0">
        {getInitials(userName)}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`${textClass} text-sm truncate`}>{userName}</p>
        <p className={`${textSecondaryClass} text-xs truncate`}>{userEmail}</p>
      </div>
    </div>
  );
}
