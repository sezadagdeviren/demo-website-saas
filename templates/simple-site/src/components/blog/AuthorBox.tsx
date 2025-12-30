import { Author } from "@/types/blog";
import { Twitter, Linkedin } from "lucide-react";
import Image from "next/image";

export default function AuthorBox({ author }: { author: Author }) {
    return (
        <div className="flex flex-col md:flex-row gap-12 items-start py-12 border-b border-border">
            <div className="relative w-24 h-24 flex-shrink-0 grayscale hover:grayscale-0 transition-all duration-700">
                <Image
                    src={author.photo}
                    alt={author.name}
                    fill
                    className="object-cover"
                />
            </div>

            <div className="flex-1">
                <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xl font-black font-serif tracking-tight">Written by {author.name}</h4>
                    <div className="flex gap-4">
                        {author.social.twitter && (
                            <a href={author.social.twitter} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                <Twitter size={18} />
                            </a>
                        )}
                        {author.social.linkedin && (
                            <a href={author.social.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                <Linkedin size={18} />
                            </a>
                        )}
                    </div>
                </div>
                <p className="text-muted-foreground leading-relaxed text-sm max-w-2xl mb-6 italic">
                    {author.bio}
                </p>

                <div className="flex flex-wrap gap-2">
                    {author.expertise.map(exp => (
                        <span key={exp} className="text-[10px] font-black uppercase tracking-widest text-primary px-3 py-1 bg-muted">
                            #{exp}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
