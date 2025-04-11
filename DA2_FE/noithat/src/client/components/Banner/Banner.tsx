import { memo, useEffect, useRef } from 'react';
import { cn } from '~/utils/cn';

interface BehaveType {
    wrapper?: 'left' | 'right' | 'top' | 'bottom';
    content?: 'left' | 'right' | 'top' | 'bottom';
}

interface Classname {
    wrapper?: string;
    content?: string;
}

interface Props {
    children?: React.ReactNode;
    hasParalllax?: boolean;
    image?: string;
    className?: Classname;
    behave?: BehaveType;
}

function Banner({ hasParalllax, image, className, children, behave = { wrapper: 'top' } }: Props) {
    const bannerRef = useRef<HTMLImageElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    const eventScroll = () => {
        let value = window.scrollY;

        if (contentRef.current && bannerRef.current) {
            bannerRef.current.style[behave.wrapper!] = -(value * 0.6) + 'px';

            if (behave.content && children) {
                contentRef.current.style[behave.content!] = -(value * 0.6) + 'px';
            }
        }
    };

    useEffect(() => {
        if (hasParalllax) {
            window.addEventListener('scroll', eventScroll);

            return () => {
                window.removeEventListener('resize', eventScroll);
            };
        }
    }, []);

    return (
        <section
            className={cn(
                'relative flex h-[557px] w-full items-center justify-center overflow-hidden',
                className?.wrapper,
            )}
        >
            <img ref={bannerRef} src={image} alt="" className="absolute h-full w-full object-cover" />
            <div ref={contentRef} className={className?.content}>
                {children}
            </div>
        </section>
    );
}

export default memo(Banner);
