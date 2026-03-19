import { Outlet, useNavigate, useLocation } from 'react-router';
import {
  Home,
  BarChart3,
  FolderKanban,
  BookOpen,
  StickyNote,
  Settings,
} from 'lucide-react';

const tabs = [
  { path: '/', icon: Home, label: '首页' },
  { path: '/mood', icon: BarChart3, label: '心情' },
  { path: '/projects', icon: FolderKanban, label: '项目' },
  { path: '/learning', icon: BookOpen, label: '学习' },
  { path: '/notes', icon: StickyNote, label: '随手记' },
  { path: '/settings', icon: Settings, label: '设置' },
];

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const hideTabs = location.pathname.startsWith('/survey');

  return (
    <div
      className="flex justify-center w-full min-h-screen bg-[#d8f3dc]"
      style={{ fontFamily: "'Noto Sans SC', sans-serif" }}
    >
      <div className="w-full max-w-[430px] min-h-screen min-h-[100dvh] bg-[#f4faf6] flex flex-col relative shadow-2xl">
        {/* Page content */}
        <div className={`flex-1 overflow-y-auto ${hideTabs ? '' : 'pb-20'}`}>
          <Outlet />
        </div>

        {/* Bottom navigation bar - fixed at bottom */}
        {!hideTabs && (
          <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto bg-white border-t border-[#b7e4c7] flex items-center h-16 z-50 shadow-[0_-2px_12px_rgba(45,106,79,0.08)] pb-safe">
            {tabs.map((tab) => {
              const isActive =
                location.pathname === tab.path ||
                (tab.path !== '/' && location.pathname.startsWith(tab.path));
              const Icon = tab.icon;
              return (
                <button
                  key={tab.path}
                  onClick={() => navigate(tab.path)}
                  className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition-all active:scale-90"
                >
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className={isActive ? 'text-[#2d6a4f]' : 'text-gray-400'}
                  />
                  <span
                    className={`text-[10px] transition-all ${
                      isActive ? 'text-[#2d6a4f]' : 'text-gray-400'
                    }`}
                  >
                    {tab.label}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-1 w-1 h-1 rounded-full bg-[#2d6a4f]" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
