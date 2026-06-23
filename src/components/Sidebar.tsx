import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Compass, Sun, User, Box, Moon } from 'lucide-react';
import { cn } from '../utils/cn';

export const Sidebar: React.FC<{ theme: 'dark' | 'light'; toggleTheme: () => void; user: { name: string; avatar: string } }> = ({ theme, toggleTheme, user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'batches', label: 'Đợt phân phối', icon: Box, path: '/' },
    { id: 'explore', label: 'Khám phá sáng tạo', icon: Compass, path: '/explore' },
  ];

  return (
    <div className="fixed left-0 top-0 h-screen flex items-center px-3 z-30 pointer-events-none">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-full shadow-[0px_0px_5px_rgba(0,0,0,0.05)] p-2 flex flex-col items-center justify-between h-[420px] pointer-events-auto">

        {/* Top group: logo + nav items */}
        <div className="flex flex-col gap-4 items-center">
          <button className="w-10 h-10 rounded-full bg-[var(--bg-surface-raised)] flex items-center justify-center shrink-0">
            <div className="w-4 h-4 rounded-full border-2 border-[var(--brand-primary)] flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]" />
            </div>
          </button>

          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shrink-0 outline-none focus:outline-none",
                  isActive
                    ? "bg-[var(--brand-primary)] shadow-[0px_0px_5px_rgba(0,0,0,0.1)]"
                    : "hover:bg-[var(--bg-subtle)]"
                )}
                title={item.label}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-[var(--text-tertiary)]")} />
              </button>
            );
          })}
        </div>

        {/* Bottom group: theme toggle + avatar */}
        <div className="flex flex-col gap-4 items-center">
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-all shrink-0 outline-none focus:outline-none"
            title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 cursor-pointer">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-[var(--bg-subtle)] flex items-center justify-center">
                <User className="w-5 h-5 text-[var(--text-tertiary)]" />
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
