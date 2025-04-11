// import Tippy from '@tippyjs/react/headless';
// import Search from '~/admin/components/Search';
// import { BellIcon, MessageIcon } from '~/components/Icons';
// import Image from '~/components/Image';
// import { useAppSelector } from '~/redux/hooks';
// import { RootState } from '~/redux/store';
// import { buildImageUrl } from '~/utils/function';
// import Notification from './Notification';
// import { useState } from 'react';
// import { count } from 'ckeditor5';

// function Header() {
//     const user = useAppSelector((state: RootState) => state.user);
//     const [notify, setNotify] = useState(0);

//     return (
//         <header className="fixed left-[250px] right-0 z-10 flex h-[65px] items-center justify-between border-b border-[#E2E7F1] bg-white px-[25px]">
//             <Search />
//             <div className="flex items-center *:mr-1">
//                 <div>
//                     <Tippy
//                         placement="bottom-start"
//                         offset={[-14, 3]}
//                         interactive
//                         render={() => {
//                             return (
//                                 <Notification
//                                     cbData={(count) => {
//                                         setNotify(count);
//                                         // console.log(count);
//                                     }}
//                                 />
//                             );
//                         }}
//                     >
//                         <div className="relative flex size-[42px] rounded-full hover:bg-[#e5e7eb]">
//                             <MessageIcon className="m-auto w-[24px]" />
//                             {notify !== 0 && (
//                                 <div className="bg absolute right-0 flex aspect-square min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-pink-600 pt-[1px] text-[11px] text-white">
//                                     {notify <= 5 ? notify : '+5'}
//                                 </div>
//                             )}
//                         </div>
//                     </Tippy>
//                 </div>
//                 <div className="flex size-[42px] rounded-full hover:bg-[#e5e7eb]">
//                     <BellIcon className="m-auto w-[22px]" />
//                 </div>

//                 <div className="size-[42px]">
//                     <Image className="rounded-full" src={buildImageUrl(user?.avatar)} />
//                 </div>
//             </div>
//         </header>
//     );
// }

// export default Header;

import Tippy from '@tippyjs/react/headless';
import Search from '~/admin/components/Search';
import { BellIcon, Logo, MenuIcon, MessageIcon, SearchIcon } from '~/components/Icons';
import Image from '~/components/Image';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import { buildImageUrl } from '~/utils/function';
import Notification from './Notification';
import { useState } from 'react';
import { cn } from '~/utils/cn';

interface Props {
    onCb?: () => void;
}

function Header({ onCb = () => {} }: Props) {
    const user = useAppSelector((state: RootState) => state.user);
    const [notify, setNotify] = useState(0);

    return (
        //
        <header
            className={cn(
                'fixed left-[0] right-0 z-10 flex h-[65px] items-center justify-between border-b border-[#E2E7F1] bg-white px-[25px]',
                'xl:left-[250px]',
            )}
        >
            <div className="flex items-center xl:hidden">
                <button
                    onClick={onCb}
                    className={cn('mr-2 flex size-[38px] items-center justify-center rounded-full hover:bg-[#bebebe]')}
                >
                    <MenuIcon className="" />
                </button>
                <Logo className="mr-4 size-[65px]" />
            </div>
            <Search className={cn('hidden', 'sm:flex sm:w-[280px]', 'md:w-[400px]')} />

            <div className="flex items-center *:mr-1">
                <button
                    className={cn(
                        'flex size-[40px] items-center justify-center rounded-full p-[10px] hover:bg-[#bebebe]',
                        'sm:hidden',
                    )}
                >
                    <SearchIcon className="h-[24px] w-[24px]" />
                </button>
                <div>
                    <Tippy
                        placement="bottom-start"
                        offset={[-14, 3]}
                        interactive
                        render={() => {
                            return (
                                <Notification
                                    cbData={(count) => {
                                        setNotify(count);
                                        // console.log(count);
                                    }}
                                />
                            );
                        }}
                    >
                        <div className="relative flex size-[42px] rounded-full hover:bg-[#e5e7eb]">
                            <MessageIcon className="m-auto w-[24px]" />
                            {notify !== 0 && (
                                <div className="bg absolute right-0 flex aspect-square min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-pink-600 pt-[1px] text-[11px] text-white">
                                    {notify <= 5 ? notify : '+5'}
                                </div>
                            )}
                        </div>
                    </Tippy>
                </div>
                <div className="flex size-[42px] rounded-full hover:bg-[#e5e7eb]">
                    <BellIcon className="m-auto w-[22px]" />
                </div>

                <div className="size-[42px]">
                    <Image className="rounded-full" src={buildImageUrl(user?.avatar)} />
                </div>
            </div>
        </header>
    );
}

export default Header;
