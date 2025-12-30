'use client';

import { useEffect, useState } from 'react';

export default function TableOfContents() {
    const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([]);
    const [activeId, setActiveId] = useState<string>('');

    useEffect(() => {
        const elements = Array.from(document.querySelectorAll('h2, h3'))
            .map((elem) => ({
                id: elem.id,
                text: elem.textContent || '',
                level: Number(elem.tagName.charAt(1)),
            }))
            .filter((h) => h.id);

        setTimeout(() => setHeadings(elements), 0);

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.id);
                    }
                });
            },
            { rootMargin: '-10% 0% -80% 0%' }
        );

        document.querySelectorAll('h2, h3').forEach((elem) => observer.observe(elem));
        return () => observer.disconnect();
    }, []);

    if (headings.length === 0) return null;

    return (
        <nav className="space-y-6">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground border-b border-border pb-4">On this page</h4>
            <ul className="space-y-4">
                {headings.map((heading) => (
                    <li
                        key={heading.id}
                        style={{ paddingLeft: `${(heading.level - 2) * 1}rem` }}
                    >
                        <a
                            href={`#${heading.id}`}
                            className={`text-xs font-bold transition-all duration-300 block ${activeId === heading.id
                                ? 'text-foreground border-l-2 border-foreground pl-3 -ml-3'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            {heading.text}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
