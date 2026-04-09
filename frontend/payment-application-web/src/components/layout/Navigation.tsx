import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Clock, User as UserIcon } from 'lucide-react';

export const Navigation = () => {
    const navItems = [
        { name: 'Home', path: '/', icon: Home },
        { name: 'Explore', path: '/explore', icon: Compass },
        { name: 'History', path: '/history', icon: Clock },
        { name: 'Profile', path: '/profile', icon: UserIcon },
    ];

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 flex-col border-r border-gray-200 bg-white min-h-[calc(100vh-4rem)] relative z-30">
                <nav className="flex-1 space-y-1 p-4">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                className={({ isActive }) =>
                                    `group flex items-center rounded-md px-3 py-2 text-sm font-medium ${isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                    }`
                                }
                            >
                                <Icon className="mr-3 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                                {item.name}
                            </NavLink>
                        );
                    })}
                </nav>
            </aside>

            {/* Mobile Bottom Tab Navigation */}
            <nav className="fixed bottom-0 z-40 flex w-full border-t border-gray-200 bg-white pb-safe pt-1 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex flex-1 flex-col items-center justify-center space-y-1 pb-2 pt-1 ${isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'
                                }`
                            }
                        >
                            <Icon className="h-6 w-6" aria-hidden="true" />
                            <span className="text-[10px] font-medium">{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </>
    );
};
