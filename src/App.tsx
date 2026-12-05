import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import ChatInterface from './components/ChatInterface';
import PatientRecords from './components/PatientRecords';
import { MessageSquare, Users, LogOut, ShieldAlert } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'motion/react';

function MainLayout() {
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'chat' | 'records'>('chat');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row h-[100dvh] font-sans text-dark overflow-hidden">

      
      {/* Mobile Header */}
      <div className="md:hidden bg-white px-4 py-3 border-b border-primary/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">D</div>
          <span className="font-bold text-primary tracking-tight">D-vey</span>
        </div>
        <button onClick={logout} className="p-2 -mr-2 text-dark/50 hover:text-dark">
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-[280px] bg-white border-r border-primary/20 flex-col h-full shrink-0">
        <div className="p-6 border-b border-primary/10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-xl">D</div>
            <h1 className="text-xl font-bold tracking-tight text-primary">D-vey <span className="text-xs font-normal text-dark opacity-60 block">Clinical AI Assistant</span></h1>
          </div>
          <div className="bg-primary/5 p-3 rounded-lg flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Biometric Secured</span>
            <div className="w-2 h-2 rounded-full bg-success"></div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <p className="px-2 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-dark/40">Standing Orders CHPRBN</p>
          <button
            onClick={() => setActiveTab('chat')}
            className={clsx(
              "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left",
              activeTab === 'chat' ? "bg-primary/10 text-primary font-medium" : "text-dark/80 hover:bg-primary/5 text-sm"
            )}
          >
            {activeTab === 'chat' && <div className="w-2 h-2 rounded-full bg-primary shrink-0"></div>}
            <MessageSquare className={clsx("w-5 h-5", activeTab !== 'chat' && "opacity-70")} />
            Clinical Assistant
          </button>
          <button
            onClick={() => setActiveTab('records')}
            className={clsx(
              "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left",
              activeTab === 'records' ? "bg-primary/10 text-primary font-medium" : "text-dark/80 hover:bg-primary/5 text-sm"
            )}
          >
            {activeTab === 'records' && <div className="w-2 h-2 rounded-full bg-primary shrink-0"></div>}
            <Users className={clsx("w-5 h-5", activeTab !== 'records' && "opacity-70")} />
            Patient Records
          </button>
        </div>

        <div className="p-6 mt-auto bg-background/50 border-t border-primary/10 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="opacity-60 font-medium">Provider</span>
            <span className="text-dark font-bold truncate max-w-[120px]">{user.displayName || user.email}</span>
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="opacity-60 font-medium">Cloud Sync Status</span>
            <span className="text-success font-bold uppercase tracking-tighter">Active</span>
          </div>
          <div className="w-full bg-primary/20 h-1 rounded-full overflow-hidden mb-4">
            <div className="w-2/3 h-full bg-primary"></div>
          </div>
          <button onClick={logout} className="w-full flex items-center justify-center gap-2 py-2 text-dark/40 hover:text-error hover:bg-red-50 rounded-lg transition-colors font-medium">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full bg-white/40 overflow-hidden relative">
        <header className="hidden md:flex h-16 border-b border-primary/10 items-center justify-between px-8 bg-white/80 backdrop-blur-sm shrink-0">
          <div className="flex gap-8">
            <div className="text-sm"><span className="opacity-40 font-medium">System:</span> <span className="font-bold">Active</span></div>
            <div className="text-sm"><span className="opacity-40 font-medium">Auth:</span> <span className="font-bold text-success">Verified</span></div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative pb-[72px] md:pb-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full flex flex-col"
          >
            {activeTab === 'chat' ? <ChatInterface /> : <PatientRecords />}
          </motion.div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-primary/10 flex pb-[env(safe-area-inset-bottom)] shrink-0 z-50">
        <button
          onClick={() => setActiveTab('chat')}
          className={clsx(
            "flex-1 py-4 flex flex-col items-center gap-1 transition-colors relative",
            activeTab === 'chat' ? "text-primary" : "text-dark/40 hover:text-dark"
          )}
        >
          <MessageSquare className={clsx("w-6 h-6", activeTab === 'chat' && "fill-primary/10")} />
          <span className="text-[10px] font-medium">Assistant</span>
          {activeTab === 'chat' && (
            <motion.div layoutId="nav-indicator" className="absolute top-0 w-12 h-1 bg-primary rounded-b-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('records')}
          className={clsx(
            "flex-1 py-4 flex flex-col items-center gap-1 transition-colors relative",
            activeTab === 'records' ? "text-primary" : "text-dark/40 hover:text-dark"
          )}
        >
          <Users className={clsx("w-6 h-6", activeTab === 'records' && "fill-primary/10")} />
          <span className="text-[10px] font-medium">Records</span>
          {activeTab === 'records' && (
            <motion.div layoutId="nav-indicator" className="absolute top-0 w-12 h-1 bg-primary rounded-b-full" />
          )}
        </button>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
