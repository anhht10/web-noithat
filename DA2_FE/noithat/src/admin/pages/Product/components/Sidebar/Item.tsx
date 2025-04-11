import { useState } from 'react';
import { ArrowBottom } from '~/components/Icons';
import { cn } from '~/utils/cn';

interface Props {
    children: React.ReactNode;
    title?: string;
    isOpen?: boolean;
}

function Item({ children, title, isOpen = false }: Props) {
    const [open, setOpen] = useState(isOpen);

    return (
        <>
            <div className="my-[11px] flex items-center justify-between border-b border-b-black px-2 py-[2px]">
                <h3 className="text-[18px] font-medium">{title}</h3>
                <button
                    onClick={() => {
                        setOpen(!open);
                    }}
                >
                    <ArrowBottom className="w-[15px]" />
                </button>
            </div>
            <ul className={cn('ml-[18px] h-[200px] transition-all scroll-2', { 'h-0': !open })}>{children}</ul>
        </>
    );
}

export default Item;
