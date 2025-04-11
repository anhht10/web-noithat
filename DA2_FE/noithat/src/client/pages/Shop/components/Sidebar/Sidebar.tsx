import React, { memo, useState } from 'react';
import { ClearIcon, MenuIconCircle } from '~/components/Icons';
import FilerIcon from '~/components/Icons/FilterIcon';
import { cn } from '~/utils/cn';

interface Props {
    children: React.ReactNode;
}

function Sidebar({ children }: Props) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <aside
            className={cn(
                'top-[85px] w-[280px] border border-[#E2E7F1] bg-white pl-[15px] pr-[10px] transition-all',
                'fixed bottom-0 top-0 z-[100] pl-[10px] pt-[30px]',
                isOpen ? 'right-0' : '-right-[280px]',
                'md:sticky md:z-auto md:block md:h-min md:max-h-[518px] md:overflow-hidden md:py-[9px] md:pl-[15px]',
            )}
        >
            <div className="md:hidden">
                {!isOpen ? (
                    <button
                        onClick={() => {
                            setIsOpen(true);
                        }}
                        className="absolute right-full top-1/2 flex size-[34px] -translate-y-1/2 items-center justify-center rounded-[6px] bg-[#ffad79] transition-colors hover:bg-[#f1c169]"
                    >
                        <FilerIcon className="size-[16px] text-white" />
                    </button>
                ) : (
                    <button
                        onClick={() => {
                            setIsOpen(false);
                        }}
                        className="absolute right-full top-1/2 flex size-[34px] -translate-y-1/2 items-center justify-center rounded-[6px] bg-[#ffad79] transition-colors hover:bg-[#f1c169]"
                    >
                        <ClearIcon className="size-[16px] text-white" />
                    </button>
                )}
            </div>
            <div className={cn('pr-[5px] scroll-thin', 'h-full', 'md:h-min md:max-h-[500px]')}>
                <div className="ml-[18px] flex items-center py-2">
                    <MenuIconCircle />
                    <p className="ml-[10px] mt-[5px] text-[18px] font-medium">Danh Mục</p>
                </div>
                <div className={cn('pb-2 pl-[8px] pr-2 pt-1', 'mb:pl-[20px]')}>{children}</div>
            </div>
        </aside>
    );
}

export default memo(Sidebar);
