import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';

interface ArticleHeaderProps {
    title: string;
    category: string;
    type: string;
    date: string;
    readTime: string;
    authorName: string;
}

export default function ArticleHeader({
    title,
    category,
    date,
    readTime,
    authorName,
}: Omit<ArticleHeaderProps, 'authorPhoto' | 'type'>) {
    return (
        <div className="space-y-6 text-left border-b border-border pb-12">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <span className="text-foreground">{category}</span>
                <span>/</span>
                <span>{readTime} reading time</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-serif font-medium text-foreground leading-[1.1] tracking-tightest">
                {title}
            </h1>

            <div className="flex items-center gap-4 pt-2">
                <div className="flex flex-col">
                    <p className="text-sm font-bold text-foreground">
                        <span className="text-muted-foreground font-medium mr-1">Written by</span> {authorName}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">
                        Published on {format(new Date(date), 'MMMM dd, yyyy', { locale: enUS })}
                    </p>
                </div>
            </div>
        </div>
    );
}
