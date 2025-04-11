import { useState } from 'react';
import ArrowIcon from '~/components/Icons/Arrow';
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
                    <ArrowIcon className={cn('w-[15px] transition-all', !open && 'rotate-180')} />
                </button>
            </div>
            <ul
                className={cn('h-[200px] font-light transition-all !scroll-2', {
                    'h-0': !open,
                })}
            >
                {children}
            </ul>
        </>
    );
}

export default Item;
