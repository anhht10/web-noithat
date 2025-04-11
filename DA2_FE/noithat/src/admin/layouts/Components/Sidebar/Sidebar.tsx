// import routes from '~/config/routes';
// import Menu, { MenuItem } from './Menu';

// function Sidebar() {
//     return (
//         <div>
//             <aside className="fixed z-10 flex h-screen w-[250px] flex-col border-r border-[#E2E7F1] bg-white">
//                 <header className="h-[65px] w-full px-[25px] text-[35px] font-medium leading-[64px] text-[#3668FF]">
//                     Logo
//                 </header>
//                 <Menu className="">
//                     <MenuItem title="Dashboard" to={routes.admin.dashboard} isEnd={true} />
//                     <MenuItem title="Customers" to={routes.admin.users} />
//                     <MenuItem title="Products" to={routes.admin.products} />
//                     <MenuItem title="Categories" to={routes.admin.categories} />
//                     <MenuItem title="Rooms" to={routes.admin.room} />
//                     <MenuItem title="Orders" to={routes.admin.orders} />
//                     <MenuItem title="Posts" to={routes.admin.post} />
//                     <MenuItem title="Customer Support" to={routes.admin.chat[0]} />
//                 </Menu>
//             </aside>
//         </div>
//     );
// }

// export default Sidebar;

import routes from '~/config/routes';
import Menu, { MenuItem } from './Menu';
import { cn } from '~/utils/cn';
import { Logo, MenuIcon } from '~/components/Icons';

interface Props {
    isOpen?: boolean;
    onCb?: () => void;
}

function Sidebar({ isOpen = false, onCb = () => {} }: Props) {
    return (
        <div
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onCb();
                }
            }}
            className={cn(isOpen && 'fixed z-[100] h-screen w-screen bg-black/25', 'xl:z-auto xl:w-max')}
        >
            <aside
                className={cn(
                    'fixed z-10 h-screen flex-col border-r border-[#E2E7F1] bg-white transition-all',
                    isOpen ? 'w-[250px]' : 'w-0 overflow-hidden',
                    'xl:w-[250px]',
                )}
            >
                <header className="flex h-[65px] w-full items-center px-[25px] text-[35px] font-medium leading-[64px] text-[#3668FF]">
                    <button
                        tabIndex={-1}
                        onClick={onCb}
                        className={cn(
                            'mr-2 flex size-[38px] items-center justify-center rounded-full hover:bg-[#bebebe]',
                            'xl:hidden',
                        )}
                    >
                        <MenuIcon className="" />
                    </button>
                    <Logo className="size-[65px]" />
                </header>
                <Menu className="truncate">
                    <MenuItem title="Dashboard" to={routes.admin.dashboard} isEnd={true} />
                    <MenuItem title="Customers" to={routes.admin.users} />
                    <MenuItem title="Products" to={routes.admin.products} />
                    <MenuItem title="Categories" to={routes.admin.categories} />
                    <MenuItem title="Rooms" to={routes.admin.room} />
                    <MenuItem title="Orders" to={routes.admin.orders} />
                    <MenuItem title="Posts" to={routes.admin.post} />
                    <MenuItem title="Customer Support" to={routes.admin.chat[0]} />
                </Menu>
            </aside>
        </div>
    );
}

export default Sidebar;
