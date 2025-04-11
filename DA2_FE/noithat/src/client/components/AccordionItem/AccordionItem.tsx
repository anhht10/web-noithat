import { memo, useState } from 'react';

interface Props {
    title: string;
    children: React.ReactNode;
}

function AccordionItem({ title, children }: Props) {
    const [open, setOpen] = useState(false);
    return (
        <div className="my-[33px] rounded-xl bg-white pb-[16px] pt-[18px]">
            <div className="flex items-center justify-between">
                <p className="px-[25px] text-[18px] font-normal">{title}</p>
                <button
                    onClick={() => {
                        setOpen(!open);
                    }}
                    className="relative mr-[19px] size-4"
                >
                    <div className="absolute left-1/2 top-1/2 w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black"></div>
                    {open && (
                        <div className="absolute left-1/2 top-1/2 h-[15px] w-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black"></div>
                    )}
                </button>
            </div>
            {open && <div className="max-h-[400px] px-[25px] py-[18px] text-base scroll-thin">{children}</div>}
            {/* <div
                className={cn('scroll-thin', {
                    'px-[25px] py-[18px]': open,
                    'h-0': !open,
                })}
            >
                {children}
            </div> */}
        </div>
    );
}

export default memo(AccordionItem);
