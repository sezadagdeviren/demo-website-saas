import React from 'react';

interface PageHeaderProps {
    title: string;
    description?: string;
    className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, className = '' }) => {
    return (
        <div className={`mb-8 ${className}`}>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">{title}</h1>
            {description && (
                <p className="mt-2 text-lg text-gray-600">{description}</p>
            )}
        </div>
    );
};
