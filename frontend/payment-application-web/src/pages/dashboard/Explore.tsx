import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export const Explore = () => {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">Explore</h1>
            <p className="text-gray-600">Discover new features and offers coming soon to your Wallet.</p>

            <Card>
                <CardHeader>
                    <CardTitle>Welcome to Web Wallet</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-700">We've migrated to a fast, secure web platform to give you access anywhere.</p>
                </CardContent>
            </Card>
        </div>
    );
};
