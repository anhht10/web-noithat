import { cn } from '~/utils/cn';

type Props = {
    children?: React.ReactNode;
    isLoading?: Boolean;
    text?: String;
    className?: string;
};

function Loading({ children, isLoading, text, className }: Props) {
    return (
        <>
            {isLoading && (
                <div
                    className={cn(
                        'absolute inset-0 z-[100] flex items-center justify-center bg-black/25 bg-opacity-55 backdrop-blur-sm',
                        className,
                    )}
                >
                    <div
                        className={cn(
                            'absolute flex aspect-square items-center p-2',
                            'before:animate-spin-fast before:absolute before:inset-0 before:rounded-full before:border-4 before:border-y-transparent before:border-l-[#007bffab] before:border-r-[#456fe7] before:border-t-transparent before:content-[""]',
                        )}
                    >
                        <p>{text}</p>
                    </div>
                </div>
            )}
            {children}
        </>
    );
}

export default Loading;
