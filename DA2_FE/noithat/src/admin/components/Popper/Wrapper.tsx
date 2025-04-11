import { forwardRef } from 'react';
import { cn } from '~/utils/cn';

interface Props {
    children: React.ReactNode;
    className?: string;
}

const Wrapper = forwardRef<HTMLDivElement, Props>(({ children, className }, ref) => {
    return (
        // bg-gradient-to-b from-[#002b51] to-[#1d2a73]
        <div
            ref={ref}
            className={cn(
                'max-h-[min((100vh-38px)-100px,734px)] w-full overflow-hidden rounded-[8px] bg-gradient-to-b from-[#002b51] to-[#1d2a73] shadow-[0_2px_12px_rgba(0,0,0,0.12)]',
                className,
            )}
        >
            <div className="mx-3">{children}</div>
        </div>
    );
});

export default Wrapper;
