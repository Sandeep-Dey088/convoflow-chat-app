import React from 'react';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-slate-900 border-b border-slate-800/80 px-6 py-4 flex items-center justify-between z-10 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-indigo-600/20 border border-indigo-500/30 rounded-lg flex items-center justify-center text-indigo-400 shadow-md">
          <MessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight leading-none">ConvoFlow</h1>
          <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Real-Time Chat</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5 bg-slate-950/40 py-1.5 pl-2.5 pr-3.5 rounded-full border border-slate-800/50">
          <img
            src={user?.profilePicture}
            alt={user?.name}
            className="w-7 h-7 rounded-full bg-slate-800 object-cover border border-slate-700"
          />
          <div className="text-left leading-none">
            <span className="block text-xs font-semibold text-white">{user?.name}</span>
          </div>
        </div>

        <button
          onClick={logout}
          title="Sign Out"
          className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800/60 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-700/50"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
