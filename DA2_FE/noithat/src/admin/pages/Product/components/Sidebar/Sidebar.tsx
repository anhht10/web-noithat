import React from 'react';

interface Props {
    children: React.ReactNode;
}

function Sidebar({ children }: Props) {
    return (
        <aside className="sticky top-[127px] h-min max-h-[570px] w-[280px] rounded-[6px] bg-white px-[15px] py-[9px] scroll-2">
            <div className="py-2 pl-[20px] pr-2">{children}</div>
        </aside>
    );
}

export default Sidebar;
