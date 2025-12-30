import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

interface Breadcrumb {
    name: string;
    item: string;
}

export default function Breadcrumbs({ items }: { items: Breadcrumb[] }) {
    return (
        <nav aria-label="Breadcrumb" className="mb-12 flex items-center gap-2 text-sm font-medium text-gray-400 overflow-x-auto whitespace-nowrap scrollbar-hide">
            <Link href="/" className="flex items-center gap-1 hover:text-foreground transition-colors">
                <Home size={14} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Archive</span>
            </Link>

            {items.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                    <ChevronRight size={14} className="text-gray-300" />
                    <Link
                        href={item.item}
                        className={index === items.length - 1 ? 'text-gray-900 font-bold' : 'hover:text-black transition-colors'}
                    >
                        {item.name}
                    </Link>
                </div>
            ))}
        </nav>
    );
}
