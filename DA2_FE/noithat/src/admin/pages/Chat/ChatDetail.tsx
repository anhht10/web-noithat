import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import MessageService from '~/admin/services/MessageService';
import Flight from '~/components/Icons/Flight';
import Image from '~/components/Image';
import echo from '~/echo';
import useMutationHook from '~/hooks/useMutationHook';
import { useAppSelector } from '~/redux/hooks';
import { cn } from '~/utils/cn';
import { buildImageUrl, timeAgo } from '~/utils/function';

const fetchUserMMsg = async ({ queryKey }: any) => {
    const qr = queryKey[1];

    return await MessageService.getMessage(qr.id, qr.params);
};
function ChatDetail() {
    const { id: iduser } = useParams();
    const user = useAppSelector((state) => state.user);

    const [value, setValue] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: [`admin-get-detail-chat-${iduser}`, { id: iduser, params: {} }],
        queryFn: fetchUserMMsg,
        refetchOnWindowFocus: false,
        enabled: !!iduser,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();
    const mutation = useMutationHook(async (data: any) => MessageService.createMessage(data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.setQueryData(
                    [`admin-get-detail-chat-${iduser}`, { id: iduser, params: {} }],
                    (old: any) => {
                        const newChats = [data.data, ...old.data.chat];
                        const newData = { ...old.data, chat: newChats };
                        return { ...old, data: newData };
                    },
                );
                setValue('');
            }
        },
    });
    const handleSubmit = async () => {
        if (value.trim().length > 0 && !!iduser && !!user.id) {
            mutation.mutate({
                sender_id: user.id,
                receiver_id: iduser,
                content: value,
                role: 'admin',
            });
        }
    };

    let showSeen = false;
    return (
        <>
            <header className="flex border-b border-b-[#b8b8b8] px-3 py-[6px] shadow-sm">
                <div className="size-[45px]">
                    <Image className="rounded-full" src={buildImageUrl(data?.data?.avatar)} />
                </div>
                <p className="ml-2 mt-[6px] font-medium">{data?.data?.name}</p>
            </header>
            <div className="relative h-full w-full bg-[#f1f6ff]">
                <ul className="absolute left-0 right-1 top-0 flex h-full flex-col-reverse justify-start px-2 pb-2 scroll-2">
                    {data?.data?.chat?.map((item: any, key: number) => {
                        return item.role === 'client' ? (
                            <li key={item.id} className={cn('mb-[15px] mt-1 flex', { '!mb-auto': key === 0 })}>
                                {(showSeen = key === 0 ? true : showSeen)}
                                <Image className="size-[30px] rounded-full" src={buildImageUrl(data?.data?.avatar)} />
                                {/* <span className="m-[0_10px_2px_0] size-[32px] self-end rounded-full bg-yellow-200 text-center"></span> */}
                                <p className="flex max-w-[75%] flex-col rounded-[10px_10px_10px_0] bg-[#f2f2f2] p-[12px_16px_4px] text-[0.95rem]">
                                    <span>{item.content}</span>
                                    <span className="-mr-2 ml-auto mt-2 text-xs font-light">
                                        {timeAgo(item.created_at)}
                                    </span>
                                </p>
                            </li>
                        ) : (
                            <li
                                key={item.id}
                                className={cn('mb-[15px] mt-1 flex flex-col items-end', { '!mb-auto': key === 0 })}
                            >
                                <p className="flex max-w-[75%] flex-col rounded-[10px_10px_0_10px] bg-[#724ae8] p-[12px_16px_4px_10px] text-[0.95rem] text-white">
                                    <span>{item.content}</span>
                                    <span className="-mr-2 ml-auto mt-2 text-xs font-light">
                                        {timeAgo(item.created_at)}
                                    </span>
                                </p>

                                <div>
                                    {item.seen === 1 && !showSeen && (
                                        <Image
                                            className="mt-1 size-[12px] rounded-full"
                                            src={buildImageUrl(data?.data?.avatar)}
                                        />
                                    )}
                                </div>
                                {(showSeen = item.seen === 1 ? true : showSeen)}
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

export default ChatDetail;
