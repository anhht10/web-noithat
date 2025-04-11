import { useState } from 'react';
import { MsgIcon, Msgweb } from '~/components/Icons';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import Chatbot from './Chatbot';

interface Props {
    newMessage?: string;
    cb?: () => void;
}
function Popper({ newMessage = '', cb = () => {} }: Props) {
    const user = useAppSelector((root: RootState) => root.user);
    const [openChat, setOpenChat] = useState<0 | 1 | 2 | 3 | 4>(0);

    console.log('new', newMessage);

    return openChat === 0 ? (
        <div className="w-[300px] overflow-hidden rounded-[6px] border bg-white shadow-md">
            <header className="border-b bg-primary px-2 py-4 text-[16.5px] font-medium text-white transition-all">
                Liên hệ với chúng tôi
            </header>
            <div className="">
                <a href="tel:+12345567" className="group flex h-[48px] px-3 py-[6px] hover:bg-[#d5d5d59e]">
                    <div className="flex size-[35px] shrink-0 items-center justify-center rounded-full bg-blue-400">
                        <Msgweb className="size-[24px] text-white" />
                    </div>
                    <div className="pl-2">
                        <p className="mt-1 text-sm font-[450] leading-4 text-[#2a2a2a] transition-all group-hover:text-primary">
                            Hotel
                        </p>
                        <p className="text-sm leading-4 text-[#656565]">0857700120</p>
                    </div>
                </a>
                <div className="group flex h-[48px] px-3 py-[6px] hover:bg-[#d5d5d59e]">
                    <div className="flex size-[35px] shrink-0 items-center justify-center rounded-full bg-blue-400">
                        <Msgweb className="size-[24px] text-white" />
                    </div>
                    <div className="pl-2">
                        <p className="mt-1 text-sm font-[450] leading-4 text-[#2a2a2a] transition-all group-hover:text-primary">
                            Zalo
                        </p>
                        <p className="text-sm leading-4 text-[#656565]">0857700120</p>
                    </div>
                </div>
                <div className="group flex h-[48px] px-3 py-[6px] hover:bg-[#d5d5d59e]">
                    <div className="flex size-[35px] shrink-0 items-center justify-center rounded-full bg-blue-400">
                        <Msgweb className="size-[24px] text-white" />
                    </div>
                    <div className="pl-2">
                        <p className="mt-1 text-sm font-[450] leading-4 text-[#2a2a2a] transition-all group-hover:text-primary">
                            Messenger
                        </p>
                        <p className="text-sm leading-4 text-[#656565]">0857700120</p>
                    </div>
                </div>
                <div
                    onClick={() => {
                        if (!!user.id) {
                            setOpenChat(4);
                        }
                    }}
                    className="group flex h-[48px] px-3 py-[6px] hover:bg-[#d5d5d59e]"
                >
                    <div className="flex size-[35px] shrink-0 items-center justify-center rounded-full bg-blue-400">
                        <Msgweb className="size-[24px] text-white" />
                    </div>
                    <div onClick={cb} className="relative mt-1 pl-2 text-sm leading-4 text-[#2a2a2a]">
                        {newMessage && (
                            <div className="absolute -right-3 top-[2px] size-[8px]">
                                <div className="absolute top-0 size-[8px] rounded-full bg-red-400"></div>
                                <div className="absolute top-0 h-full w-full animate-ping rounded-full border bg-red-400"></div>
                            </div>
                        )}
                        {!!user.id ? 'liên hệ trục tiếp với trang web' : 'Đăng nhập để liên hệ trực tiếp qua trang web'}
                        <br />
                        <p className="font-medium">{newMessage}</p>
                    </div>
                </div>
            </div>
        </div>
    ) : (
        <div className="w-[340px] overflow-hidden rounded-[6px] bg-white shadow-md">
            <header className="flex items-center border-b bg-primary px-2 py-1 text-[16.5px] font-medium text-white transition-all">
                <button
                    onClick={() => setOpenChat(0)}
                    tabIndex={-1}
                    className="mr-2 flex size-[40px] items-center justify-center rounded-full hover:bg-[#a97e4e]"
                >
                    <ArrowLeft className="size-[14px]" />
                </button>
                <span>Chat bot</span>
            </header>
            <div>
                <Chatbot />
            </div>
        </div>
    );
}

export default Popper;
