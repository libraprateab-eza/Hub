import React from 'react';
import { Settings, ClipboardList, LayoutDashboard, User } from 'lucide-react';
import { View } from '../App';
import { motion } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: View;
  setCurrentView: (view: View) => void;
  isAdmin: boolean;
  user: any;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setCurrentView, isAdmin, user }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-primary text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ClipboardList className="w-8 h-8" />
            <h1 className="text-xl font-bold tracking-tight hidden sm:block">ระบบแจ้งปัญหา hub</h1>
            <h1 className="text-lg font-bold tracking-tight sm:hidden">แจ้งปัญหา hub</h1>
          </div>
          
          <nav className="flex items-center space-x-1 sm:space-x-4">
            <button 
              onClick={() => setCurrentView('report')}
              className={`px-3 py-2 rounded-md transition-colors flex items-center space-x-1 ${currentView === 'report' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            >
              <ClipboardList className="w-5 h-5" />
              <span className="hidden md:inline">บันทึก</span>
            </button>
            <button 
              onClick={() => setCurrentView('dashboard')}
              className={`px-3 py-2 rounded-md transition-colors flex items-center space-x-1 ${currentView === 'dashboard' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="hidden md:inline">Dashboard</span>
            </button>
            <button 
              onClick={() => setCurrentView('admin')}
              className={`p-2 rounded-full transition-colors flex items-center ${currentView === 'admin' ? 'bg-white/20' : 'hover:bg-white/10'}`}
              title="Admin Panel"
            >
              <Settings className={`w-5 h-5 ${isAdmin ? 'text-yellow-400' : ''}`} />
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-4xl mx-auto"
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-300 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">พัฒนาโดย เรียนคอมกับครูซา @2026</p>
          {user && (
            <div className="mt-2 flex items-center justify-center space-x-2 text-xs text-slate-400">
              <User className="w-3 h-3" />
              <span>{user.email} {isAdmin && '(Admin)'}</span>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};
