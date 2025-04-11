// import { Outlet } from 'react-router-dom';
// import Sidebar from './Components/Sidebar';
// import Header from './Components/Header';

// function DefaultLayout() {
//     return (
//         <div className="flex">
//             <Sidebar />
//             <Header />
//             <main className=" min-h-screen flex-1 bg-[#F5F7FA] py-[24px] pt-[65px]">
//                 <Outlet />
//             </main>
//         </div>
//     );
// }

// export default DefaultLayout;

import { Outlet } from 'react-router-dom';
import Sidebar from './Components/Sidebar';
import Header from './Components/Header';
import { cn } from '~/utils/cn';
import { useState } from 'react';

function DefaultLayout() {
    const [isOpenMenu, setIsOpenMenu] = useState(false);
    return (
        <div className="flex">
            <Sidebar
                onCb={() => {
                    setIsOpenMenu((pre) => !pre);
                }}
                isOpen={isOpenMenu}
            />
            <Header
                onCb={() => {
                    setIsOpenMenu((pre) => !pre);
                }}
            />
            <main className={cn('min-h-screen flex-1 bg-[#F5F7FA] py-[24px] pt-[65px]', 'xl:ml-[250px]')}>
                <Outlet />
            </main>
        </div>
    );
}

export default DefaultLayout;
