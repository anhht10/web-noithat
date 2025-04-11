import { Outlet, useNavigate } from 'react-router-dom';
import MessageService from '../services/MessageService';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import Search from '../components/Search';
import { cn } from '~/utils/cn';
import Image from '~/components/Image';
import { images } from '~/assets/images';

import {
    parseISO,
    isValid,
    differenceInMinutes,
    differenceInHours,
    differenceInDays,
    differenceInMonths,
} from 'date-fns';
import { buildImageUrl } from '~/utils/function';
import config from '~/config';
import echo from '~/echo';

const fetchChatList = async () => {
    return await MessageService.getMessageList([]);
};
function ChatLayout() {
    const [pageR, setPageR] = useState(1);

    const navigate = useNavigate();

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-message-list'],
        queryFn: fetchChatList,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    useEffect(() => {
        if (data?.success) {
            console.log(data.data);
        }
    }, [isLoading]);

    const queryClient = useQueryClient();

    useEffect(() => {
        echo.private('client.send.msg.to.admin').listen('Client\\Msg\\MsgChannelEvent', (e: any) => {
            console.log(e);

            queryClient.invalidateQueries({ queryKey: [`admin-get-detail-chat-${e.msg.sender_id}`] });
            queryClient.invalidateQueries({ queryKey: ['admin-get-message-list'] });
        });

        echo.private('client.seen.msg.admin').listen('Client\\Msg\\MsgSeenChannelEvent', (e: any) => {
            console.log(e);
            queryClient.invalidateQueries({ queryKey: [`admin-get-detail-chat-${e.sender}`] });
        });
        return () => {
            // channel.stopListening('Client\\Msg\\MsgChannelEvent');
            echo.leaveChannel('client.send.msg.to.admin');
            echo.leaveChannel('client.seen.msg.admin');
        };
    }, []);

    const timeAgo = (timestamp: any) => {
        const date = parseISO(timestamp);

        if (!isValid(date)) {
            return 'now';
        }
        const now = new Date();
        const minutesDiff = differenceInMinutes(now, date);
        const hoursDiff = differenceInHours(now, date);
        const daysDiff = differenceInDays(now, date);
        const monthsDiff = differenceInMonths(now, date);

        if (minutesDiff < 60) {
            return `${minutesDiff} phút`;
        } else if (hoursDiff < 24) {
            return `${hoursDiff} giờ`;
        } else if (daysDiff < 30) {
            return `${daysDiff} ngày`;
        } else if (monthsDiff < 12) {
            return `${monthsDiff} tháng`;
        } else {
            return `${Math.floor(monthsDiff / 12)} năm`;
        }
    };

    return (
        <div className="mx-[25px] flex h-[99.8%] flex-col">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">Customer support</span>
            </h1>
            {/*  */}

            <div className="mt-[20px] flex flex-1 overflow-hidden rounded-[6px] pr-6">
                <div className="flex w-[300px] flex-col rounded-l-[6px] border border-[#b8b8b8] bg-white py-3 text-[18px] text-black *:my-[6px]">
                    <header className="">
                        <div className="px-3">
                            <Search className="h-[36px] w-full rounded-[6px] bg-[#eaeeee] text-[14px]" />
                        </div>
                        <div className="mt-4 border-b border-b-[#b8b8b8] px-4 text-[14px] font-normal">
                            <button
                                onClick={() => setPageR(1)}
                                className={cn('border-b-2 border-b-transparent hover:border-b-blue-500', {
                                    '!border-b-blue-500 !text-blue-500': pageR === 1,
                                })}
                            >
                                Tin nhắn
                            </button>
                            <button
                                onClick={() => setPageR(2)}
                                className={cn('ml-4 border-b-2 border-b-transparent hover:border-b-blue-500', {
                                    '!border-b-blue-500 !text-blue-500': pageR === 2,
                                })}
                            >
                                Nhiều
                            </button>
                            <button
                                onClick={() => setPageR(2)}
                                className={cn('ml-4 border-b-2 border-b-transparent hover:border-b-blue-500', {
                                    '!border-b-blue-500 !text-blue-500': pageR === 2,
                                })}
                            >
                                Bot
                            </button>
                        </div>
                    </header>

                    <div className="relative h-full">
                        <div className="absolute bottom-0 left-0 right-0 top-0 scroll-2">
                            {data?.data.map((item: any) => {
                                return (
                                    <div
                                        onClick={() => {
                                            queryClient.setQueryData(['admin-get-message-list'], (old: any) => {
                                                console.log('ol', old);
                                                const newdata = old.data.map((i: any) => {
                                                    return item.sender_id === i.sender_id ? { ...i, has_seen: 1 } : i;
                                                });
                                                return { ...old, data: newdata };
                                            });

                                            navigate(`${config.routes.admin.chat[0]}/${item.sender.id}`);
                                        }}
                                        key={item.sender_id}
                                        className="flex items-center px-4 py-[6px] hover:bg-[#d2d2d25f]"
                                    >
                                        <Image
                                            className="size-[44px] shrink-0 rounded-full"
                                            src={buildImageUrl(item.sender.avatar)}
                                        />
                                        <div className="mt-1 w-full px-2">
                                            <div
                                                className={cn('flex w-full items-center justify-between leading-5', {
                                                    '*:!font-medium *:!text-black': item.has_seen === 0,
                                                })}
                                            >
                                                <span className="line-clamp-1 flex-1 text-[16px]">
                                                    {item.sender.name}
                                                </span>
                                                <span className="text-[14px] font-light text-[#616161]">
                                                    {timeAgo(item.comment_date)}
                                                </span>
                                            </div>
                                            <p className="line-clamp-1 text-[15px] leading-6 text-[#616161]">
                                                {item.content}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
                <div className="flex w-full flex-1 flex-col rounded-r-[6px] border-y border-r border-[#b8b8b8] bg-white">
                    <Outlet />
                </div>
                {/* <div className="relative flex w-full flex-1 flex-col rounded-r-[6px] border-y border-r border-[#b8b8b8] bg-white">
                    <div className="absolute bottom-11 left-4 right-4 top-16 !overflow-x-auto scroll-2">
                        <Outlet />
                    </div>
                </div> */}
            </div>
            {/*  */}
            {/*  */}
        </div>
        // <div>
        //     <Outlet />
        // </div>
    );
}

export default ChatLayout;
