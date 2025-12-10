import { motion } from 'motion/react';
import logo from 'figma:asset/b6683a5a59fc9984056f887a19dc922f1a72ae16.png';
import { TrendingUp, Bell, CheckSquare } from 'lucide-react';

interface WelcomePageProps {
  onGetStarted: () => void;
}

export default function WelcomePage({ onGetStarted }: WelcomePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="max-w-md w-full backdrop-blur-lg bg-white/20 rounded-2xl shadow-2xl p-8 text-center border border-white/30"
      >
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex justify-center mb-6"
        >
          <img src={logo} alt="DueSphere Logo" className="w-32 h-32 rounded-lg" />
        </motion.div>
        
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-white mb-2"
        >
          DueSphere
        </motion.h1>
        
        <motion.p
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-white/90 mb-8"
        >
          Your personal assignment tracker. Stay organized, meet deadlines, and succeed.
        </motion.p>
        
        <motion.button
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          onClick={onGetStarted}
          className="w-full bg-white text-indigo-600 py-3 px-6 rounded-lg hover:bg-white/90 transition-all transform hover:scale-105 shadow-lg"
        >
          Get Started
        </motion.button>
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-8 pt-6 border-t border-white/30"
        >
          <div className="grid grid-cols-3 gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7, type: "spring", stiffness: 200 }}
              className="flex flex-col items-center"
            >
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-lg mb-2">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <p className="text-white text-sm">Track Progress</p>
            </motion.div>
            
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
              className="flex flex-col items-center"
            >
              <div className="bg-gradient-to-br from-yellow-500 to-orange-600 p-3 rounded-xl shadow-lg mb-2">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <p className="text-white text-sm">Urgency Alerts</p>
            </motion.div>
            
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.9, type: "spring", stiffness: 200 }}
              className="flex flex-col items-center"
            >
              <div className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl shadow-lg mb-2">
                <CheckSquare className="w-6 h-6 text-white" />
              </div>
              <p className="text-white text-sm">Stay Organized</p>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}