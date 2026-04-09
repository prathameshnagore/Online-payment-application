import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Navigation } from './Navigation';

export const AppLayout = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="flex min-h-screen flex-col bg-gray-50">
            <Header onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />

            <div className="flex flex-1 overflow-hidden relative">
                <Navigation />

                {/* Main Content Area */}
                <main className="flex-1 w-full overflow-y-auto overflow-x-hidden md:px-8 px-4 py-6 md:py-8 pb-20 md:pb-8">
                    <div className="mx-auto w-full max-w-4xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};
