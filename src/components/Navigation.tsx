import { Home, FolderOpen, Plus, Bell, LogOut } from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: 'home' | 'folders' | 'notifications') => void;
  onAddClick: () => void;
  onLogOff: () => void;
  theme?: 'light' | 'dark';
}

export default function Navigation({ currentPage, onNavigate, onAddClick, onLogOff, theme = 'light' }: NavigationProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'folders', label: 'Folders', icon: FolderOpen },
    { id: 'add', label: 'Add', icon: Plus },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'logoff', label: 'Log Off', icon: LogOut }
  ];

  const handleClick = (id: string) => {
    if (id === 'add') {
      onAddClick();
    } else if (id === 'logoff') {
      onLogOff();
    } else {
      onNavigate(id as 'home' | 'folders' | 'notifications');
    }
  };

  const bgClass = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
  const borderClass = theme === 'dark' ? 'border-gray-700' : 'border-gray-200';

  return (
    <nav className={`fixed bottom-0 left-0 right-0 ${bgClass} border-t ${borderClass} shadow-lg z-20`}>
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-around items-center py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const isAdd = item.id === 'add';
            const isLogOff = item.id === 'logoff';

            return (
              <button
                key={item.id}
                onClick={() => handleClick(item.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all ${
                  isAdd
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 -mt-8 shadow-lg'
                    : isLogOff
                    ? 'text-red-500 hover:bg-red-50'
                    : isActive
                    ? 'text-blue-600 bg-blue-50'
                    : theme === 'dark'
                    ? 'text-gray-300 hover:bg-gray-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className={`${isAdd ? 'w-6 h-6' : 'w-5 h-5'} mb-1`} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
