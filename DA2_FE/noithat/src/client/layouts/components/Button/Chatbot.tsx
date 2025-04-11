import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import MessageService from '~/client/services/MessageService';
import { ChatbotIcon } from '~/components/Icons';
import Flight from '~/components/Icons/Flight';
import echo from '~/echo';
import useMutationHook from '~/hooks/useMutationHook';
import { useAppSelector } from '~/redux/hooks';
import { cn } from '~/utils/cn';
import { timeAgo } from '~/utils/function';

const fetchChats = async ({ queryKey }: any) => {
    const qr = queryKey[1];
    return await MessageService.getMessage(qr.id, qr.params);
};

function Chatbot() {
    const [value, setValue] = useState('');

    const user = useAppSelector((root) => root.user);

    const { data, isLoading } = useQuery({
        queryKey: [`user-get-detail-chat-${user.id}`, { id: user.id, params: {} }],
        queryFn: fetchChats,
        refetchOnWindowFocus: false,
        enabled: !!user.id,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();
    useEffect(() => {
        if (!!user?.id) {
            echo.private(`admin.send.msg.to.client.${user?.id}`).listen('Admin\\Msg\\MsgChannelEvent', (e: any) => {
                queryClient.invalidateQueries({ queryKey: [`user-get-detail-chat-${user?.id}`] });
            });

            echo.private(`admin.seen.msg.client.${user?.id}`).listen('Admin\\Msg\\MsgSeenChannelEvent', (e: any) => {
                queryClient.setQueryData(
                    [`user-get-detail-chat-${user.id}`, { id: user.id, params: {} }],
                    (old: any) => {
                        const newData = old?.data?.map((item: any) => {
                            return item.seen === 0 ? { ...item, seen: 1 } : item;
                        });
                        return { ...old, data: newData };
                    },
                );
            });
            return () => {
                // channel.stopListening('Client\\Msg\\MsgChannelEvent');
                echo.leaveChannel('client.send.msg.to.admin');
                echo.leaveChannel('client.seen.msg.admin');
            };
        }
    }, [user?.id]);

    const mutation = useMutationHook(async (mu: any) => MessageService.createMessage(mu.id, mu.data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.setQueryData(
                    [`user-get-detail-chat-${user.id}`, { id: user.id, params: {} }],
                    (old: any) => {
                        data.data['seen'] = 0;
                        const newData = [data.data, ...old.data];

                        return { ...old, data: newData };
                        // const newChats = [data.data, ...old.data.chat];
                        // const newData = { ...old.data, chat: newChats };
                        // return { ...old, data: newData };
                    },
                );
                setValue('');
            }
        },
    });

    const handleSubmit = async () => {
        if (value.trim().length > 0 && !!user.id) {
            mutation.mutate({
                id: user.id,
                data: {
                    content: value,
                    role: 'client',
                },
            });
        }
    };

    let showSeen = false;
    return (
        <>
            <div className="relative h-[460px] w-full">
                <ul className="absolute left-0 right-1 top-0 flex h-full flex-col-reverse justify-start px-2 pb-2 scroll-2">
                    {data?.data?.map((item: any, key: number) => {
                        return item.role === 'client' ? (
                            <li
                                key={item.id}
                                className={cn('mb-[15px] flex flex-col items-end', { '!mb-auto': key === 0 })}
                            >
                                <p className="flex max-w-[75%] flex-col rounded-[10px_10px_0_10px] bg-[#724ae8] p-[12px_16px_4px_10px] text-[0.95rem] text-white">
                                    <span>{item.content}</span>
                                    <span className="-mr-2 ml-auto mt-2 text-xs font-light">
                                        {timeAgo(item.created_at)}
                                    </span>
                                </p>

                                <div>
                                    {item.seen === 1 && !showSeen && <ChatbotIcon className="mt-1 size-[12px]" />}
                                </div>
                                {(showSeen = item.seen === 1 ? true : showSeen)}
                            </li>
                        ) : (
                            <li key={item.id} className={cn('mb-[15px] flex', { '!mb-auto': key === 0 })}>
                                {(showSeen = key === 0 ? true : showSeen)}
                                <div className="m-[0_10px_2px_0] flex size-[34px] items-center justify-center self-end rounded-full bg-blue-500 text-center text-white">
                                    <ChatbotIcon />
                                </div>
                                <p className="flex max-w-[75%] flex-col rounded-[10px_10px_10px_0] bg-[#f2f2f2] p-[12px_16px_4px] text-[0.95rem]">
                                    <span>{item.content}</span>
                                    <span className="-mr-2 ml-auto mt-2 text-xs font-light">
                                        {timeAgo(item.created_at)}
                                    </span>
                                </p>
                            </li>
                        );
                    })}
                </ul>
            </div>
            <div className="flex items-center border-t border-[#b8b8b8] px-4 shadow-2xl">
                <textarea
                    placeholder="chat..."
                    rows={1}
                    value={value}
                    onChange={(e) => {
                        // onChange(e);
                        setValue(e.target.value);
                    }}
                    onInput={(e) => {
                        const t = e.target as HTMLTextAreaElement;
                        t.style.height = 'auto';
                        const currentHeight = t.scrollHeight;
                        t.style.height = `${currentHeight}px`;
                    }}
                    className="w-full resize-none overflow-hidden bg-white py-3 text-base outline-none"
                ></textarea>
                <button
                    onClick={handleSubmit}
                    className="group flex size-[40px] shrink-0 items-center justify-center rounded-full hover:bg-blue-400"
                >
                    <Flight className="ml-[1px] size-[20px] text-blue-500 group-hover:text-white" />
                </button>
            </div>
        </>
    );
}

export default Chatbot;

// <div>
//     <ul className="h-[460px] overflow-auto p-[30px_20px_70px]">
//         <li className="flex">
//             <span className="m-[0_10px_2px_0] size-[32px] self-end rounded-full bg-yellow-200 text-center"></span>
//             <p className="max-w-[75%] rounded-[10px_10px_10px_0] bg-[#f2f2f2] p-[12px_16px] text-[0.95rem]">
//                 hi there <br />
//                 How can i help you today?
//             </p>
//         </li>
//         <li className="m-[20px_0] flex justify-end">
//             <p className="max-w-[75%] rounded-[10px_10px_0_10px] bg-[#724ae8] p-[12px_16px] text-[0.95rem] text-white">
//                 Lorem ipsum dolor sit amet consectetur adipisicing elit. Libero saepe suscipit sunt est cum
//                 perspiciatis blanditiis eligendi. Suscipit harum, debitis, minus earum voluptatibus eos neque
//                 quia dolorum sint, dolorem omnis?
//             </p>
//         </li>
//     </ul>
//     <div className="absolute bottom-0 flex min-h-[55px] w-full gap-[5px] overflow-hidden rounded-b-[6px] border-t border-t-[#c3c3c3] bg-white p-[5px_15px]">
//         <textarea
//             placeholder="Comments..."
//             rows={1}
//             value={value}
//             onChange={(e) => {
//                 // onChange(e);
//                 setValue(e.target.value);
//             }}
//             onInput={(e) => {
//                 const t = e.target as HTMLTextAreaElement;
//                 t.style.height = 'auto';
//                 const currentHeight = t.scrollHeight;
//                 t.style.height = `${currentHeight}px`;
//             }}
//             className="w-full resize-none overflow-hidden bg-white px-1 py-3 outline-none"
//         ></textarea>
//         <button className="group flex size-[40px] shrink-0 items-center justify-center rounded-full hover:bg-blue-400">
//             <Flight className="ml-[1px] size-[20px] text-blue-500 group-hover:text-white" />
//         </button>
//     </div>
// </div>
