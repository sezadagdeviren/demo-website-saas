import React from 'react';
import { Info, AlertTriangle, Lightbulb, Quote } from 'lucide-react';

interface CalloutProps {
    type?: 'info' | 'warning' | 'tip';
    title?: string;
    children: React.ReactNode;
}

export const Callout = ({ type = 'info', title, children }: CalloutProps) => {
    const styles = {
        info: {
            bg: 'bg-blue-50 dark:bg-blue-950/20',
            border: 'border-blue-100 dark:border-blue-900/50',
            icon: <Info className="text-blue-500" size={20} />,
            title: 'text-blue-900 dark:text-blue-200'
        },
        warning: {
            bg: 'bg-amber-50 dark:bg-amber-950/20',
            border: 'border-amber-100 dark:border-amber-900/50',
            icon: <AlertTriangle className="text-amber-500" size={20} />,
            title: 'text-amber-900 dark:text-amber-200'
        },
        tip: {
            bg: 'bg-emerald-50 dark:bg-emerald-950/20',
            border: 'border-emerald-100 dark:border-emerald-900/50',
            icon: <Lightbulb className="text-emerald-500" size={20} />,
            title: 'text-emerald-900 dark:text-emerald-200'
        }
    };

    const s = styles[type];

    return (
        <div className={`my-8 p-8 ${s.bg} border ${s.border} rounded-[2rem] transition-all hover:shadow-xl`}>
            <div className="flex items-center gap-3 mb-4">
                {s.icon}
                {title && <span className={`text-xs font-black uppercase tracking-widest ${s.title}`}>{title}</span>}
            </div>
            <div className="text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                {children}
            </div>
        </div>
    );
};

export const QuoteBlock = ({ children }: { children: React.ReactNode }) => {
    return (
        <blockquote className="my-16 relative p-12 bg-gray-50 dark:bg-zinc-900/50 rounded-[3rem] border-none italic">
            <Quote className="absolute -top-6 -left-6 w-12 h-12 text-black dark:text-white opacity-10" />
            <div className="relative z-10 text-2xl md:text-3xl font-black text-gray-900 dark:text-white leading-tight tracking-tight">
                &ldquo;{children}&rdquo;
            </div>
            <div className="mt-6 flex items-center gap-3">
                <div className="w-8 h-px bg-gray-200 dark:bg-zinc-800"></div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-zinc-500">Editoryal Alıntı</span>
            </div>
        </blockquote>
    );
};
