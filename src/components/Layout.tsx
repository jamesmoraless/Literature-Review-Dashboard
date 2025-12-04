import React from 'react';
import { LayoutDashboard, FileText, Settings, Menu, CheckCircle } from 'lucide-react';

import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = React.useState(true);
    const location = useLocation();

    const isActive = (path: string) => location.pathname.startsWith(path);

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`bg-white shadow-md transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'
                    } flex flex-col`}
            >
                <div className="p-4 flex items-center justify-between border-b">
                    <h1 className={`font-bold text-xl text-primary ${!sidebarOpen && 'hidden'}`}>
                        Screening
                    </h1>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 rounded hover:bg-gray-100"
                    >
                        <Menu size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <Link
                        to="/dashboard"
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${isActive('/dashboard')
                            ? 'bg-primary/10 text-primary'
                            : 'hover:bg-gray-50 text-gray-600'
                            }`}
                    >
                        <LayoutDashboard size={20} />
                        {sidebarOpen && <span>Dashboard</span>}
                    </Link>
                    <Link
                        to="/studies"
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${isActive('/studies') || isActive('/study')
                            ? 'bg-primary/10 text-primary'
                            : 'hover:bg-gray-50 text-gray-600'
                            }`}
                    >
                        <FileText size={20} />
                        {sidebarOpen && <span>Studies</span>}
                    </Link>
                    <Link
                        to="/review"
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${isActive('/review')
                            ? 'bg-primary/10 text-primary'
                            : 'hover:bg-gray-50 text-gray-600'
                            }`}
                    >
                        <CheckCircle size={20} />
                        {sidebarOpen && <span>Review Mode</span>}
                    </Link>
                    <Link
                        to="/settings"
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${isActive('/settings')
                            ? 'bg-primary/10 text-primary'
                            : 'hover:bg-gray-50 text-gray-600'
                            }`}
                    >
                        <Settings size={20} />
                        {sidebarOpen && <span>Settings</span>}
                    </Link>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-8">
                {children}
            </main>
        </div>
    );
};

export default Layout;
