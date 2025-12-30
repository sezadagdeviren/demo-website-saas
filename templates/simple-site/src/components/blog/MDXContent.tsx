import { MDXRemote } from 'next-mdx-remote/rsc';
import { QuoteBlock, Callout } from './ContentBlocks';
import Image from 'next/image';

const components = {
    QuoteBlock,
    Callout,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    img: ({ alt, ...props }: any) => (
        <div className="relative h-[400px] w-full my-12 rounded-3xl overflow-hidden shadow-lg">
            <Image
                src={props.src || ''}
                alt={alt || 'Blog image'}
                fill
                className="object-cover"
            />
        </div>
    ),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    h2: (props: any) => <h2 {...props} id={props.children?.toString().toLowerCase().replace(/\s+/g, '-')} />,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    h3: (props: any) => <h3 {...props} id={props.children?.toString().toLowerCase().replace(/\s+/g, '-')} />,
};

export default function MDXContent({ source }: { source: string }) {
    return (
        <div className="prose prose-lg prose-gray max-w-none">
            <MDXRemote source={source} components={components} />
        </div>
    );
}
