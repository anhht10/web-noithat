import React from 'react';

interface Props {
    children: React.ReactNode;
}

function Sidebar({ children }: Props) {
    return (
        <aside className="sticky top-[85px] h-min max-h-[518px] w-[280px] overflow-hidden border border-[#E2E7F1] bg-white py-[9px]">
            <div className="h-min max-h-[500px] pr-[5px] scroll-thin">
                <div className="py-2">{children}</div>
            </div>
        </aside>
    );
}

export default Sidebar;
