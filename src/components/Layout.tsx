import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Briefcase,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/interviews', label: 'Interviews', icon: Briefcase },
  { to: '/study', label: 'Study Planner', icon: BookOpen },
  { to: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
  { to: '/practice', label: 'Practice Tracker', icon: ListChecks },
  { to: '/resume', label: 'Resume', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/interviews': 'Interviews',
  '/study': 'Study Planner',
  '/quizzes': 'Quizzes',
  '/practice': 'Practice Tracker',
  '/resume': 'Resume Builder',
  '/settings': 'Settings',
};

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { data, notifications, unreadCount, toggleNotificationRead, markAllNotificationsRead } =
    useApp();

  const currentTitle = ROUTE_TITLES[location.pathname] ?? 'PlaceMate';
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [notifOpen]);

  const renderSidebarLinks = (collapsed: boolean) => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                collapsed ? 'justify-center px-2' : ''
              } ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`
            }
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col bg-white border-r border-slate-200/90 sticky top-0 h-screen transition-[width] duration-200 shrink-0 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-slate-100 px-4 ${
            sidebarCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <NavLink
            to="/"
            className="flex items-center gap-2.5 text-slate-900 font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-[18px] h-[18px]" />
            </span>
            {!sidebarCollapsed && <span className="text-[16px]">PlaceMate</span>}
          </NavLink>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {renderSidebarLinks(sidebarCollapsed)}

        <div className="p-3 border-t border-slate-100">
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="w-full flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="px-2 py-1.5">
              <p className="text-xs font-medium text-slate-900 truncate">
                {data.settings.name || 'Student'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {data.settings.targetRole || 'Placement Candidate'}
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-slate-200 shadow-xl">
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
              <NavLink
                to="/"
                className="flex items-center gap-2.5 text-slate-900 font-bold tracking-tight"
              >
                <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <GraduationCap className="w-[18px] h-[18px]" />
                </span>
                <span className="text-[16px]">PlaceMate</span>
              </NavLink>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarLinks(false)}
            <div className="p-4 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-900 truncate">
                {data.settings.name || 'Student'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {data.settings.college} · {data.settings.graduationYear}
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden sm:inline-block text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
              {todayLabel}
            </span>

            {/* Notifications Bell & Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-indigo-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Reminders</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {unreadCount} unread of {notifications.length}
                      </p>
                    </div>
                    {notifications.length > 0 && unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="py-8 px-4 text-center">
                        <p className="text-sm font-medium text-slate-700">All caught up</p>
                        <p className="text-xs text-slate-500 mt-1">
                          No urgent interviews, overdue tasks, or study alerts right now.
                        </p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 flex items-start gap-3 transition-colors ${
                            n.read ? 'bg-white' : 'bg-indigo-50/40'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (!n.read) toggleNotificationRead(n.id);
                              setNotifOpen(false);
                              navigate(n.link);
                            }}
                            className="flex-1 text-left cursor-pointer min-w-0"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs font-semibold ${
                                  n.severity === 'urgent'
                                    ? 'text-red-700'
                                    : n.severity === 'warning'
                                    ? 'text-amber-700'
                                    : 'text-indigo-700'
                                }`}
                              >
                                {n.severity === 'urgent'
                                  ? 'Urgent'
                                  : n.severity === 'warning'
                                  ? 'Attention'
                                  : 'Reminder'}
                              </span>
                              {!n.read && (
                                <span className="text-[11px] font-medium text-indigo-600">
                                  · Unread
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium text-slate-900 mt-0.5 truncate">
                              {n.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">{n.message}</p>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleNotificationRead(n.id)}
                            title={n.read ? 'Mark as unread' : 'Mark as read'}
                            aria-label={n.read ? 'Mark as unread' : 'Mark as read'}
                            className={`p-1.5 rounded-md border text-xs shrink-0 cursor-pointer transition-colors ${
                              n.read
                                ? 'border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                                : 'border-indigo-200 text-indigo-600 bg-white hover:bg-indigo-50'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
