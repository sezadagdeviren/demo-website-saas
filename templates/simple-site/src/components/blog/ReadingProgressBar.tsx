'use client';

import { useEffect, useState } from 'react';

export default function ReadingProgressBar() {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const updateProgress = () => {
            const currentProgress = window.scrollY;
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (scrollHeight) {
                setProgress(Number((currentProgress / scrollHeight).toFixed(2)) * 100);
            }
        };

        window.addEventListener('scroll', updateProgress);
        return () => window.removeEventListener('scroll', updateProgress);
    }, []);

    return (
        <div className="fixed top-0 left-0 w-full h-1.5 z-[100] bg-transparent pointer-events-none">
            <div
                className="h-full bg-gradient-to-r from-primary via-violet-500 to-indigo-500 transition-all duration-150 ease-out shadow-[0_0_20px_rgba(139,92,246,0.5)]"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}
