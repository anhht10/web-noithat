import { useState } from 'react';
import { cn } from '~/utils/cn';

interface Props {
    data: {
        title?: React.ReactNode;
        text?: React.ReactNode;
        type?: 'Success' | 'Error' | 'Warring';
    };

    location?: 'top' | 'left' | 'right';
    className?: string;
    isShow?: boolean;
}

function Message({ data = { type: 'Success' }, className, isShow, location = 'top' }: Props) {
    const loca = {
        top: ['left-1/2 bottom-full -translate-x-1/2', 'bottom-[calc(100%-62px)]'],
        left: ['-left-[260px] w-[260px] top-2', 'left-2'],
        right: ['-right-[260px] w-[260px] top-2', 'right-2'],
    };

    const type = {
        Success: ['border-green-400', 'text-green-400'],
        Warring: ['border-yellow-400', 'text-yellow-400'],
        Error: ['border-red-400', 'text-red-400'],
    };

    return (
        <div
            className={cn(
                'absolute z-[100] w-max overflow-hidden border border-l-4 bg-white px-[12px] py-[10px] text-[14px] transition-all',
                loca[location][0],
                type[data.type!]?.[0],

                className,
                {
                    [loca[location][1]]: isShow,
                },
            )}
        >
            <div>
                <h2 className={cn('mb-[6px] overflow-hidden text-[16px] font-medium underline', type[data.type!]?.[1])}>
                    {!!data?.title ? data?.title : data?.type}
                </h2>
                <p className="line-clamp-3">{data?.text}</p>
            </div>
        </div>
    );
}

export default Message;
