import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import NotifyService from '~/client/services/NotifyService';
import echo from '~/echo';
import { useAppSelector } from '~/redux/hooks';
import { cn } from '~/utils/cn';

const fetchOrder = async ({ queryKey }: any) => {
    const { id, params } = queryKey[1];

    return await NotifyService.getNotifyList(id, params);
};
interface Props {
    cbData: (count: number) => void;
}
function Notification({ cbData = (count: number) => {} }: Props) {
    const user = useAppSelector((state) => state.user);

    const { data, isLoading } = useQuery({
        queryKey: ['client-get-notify-header', { id: user.id, params: { limit: 5, page: 1 } }],
        queryFn: fetchOrder,
        enabled: !!user.id,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    // const {dt, setDt}

    const queryClient = useQueryClient();
    useEffect(() => {
        echo.private(`admin.notify.send.client.${user?.id}`).listen(
            'Admin\\Notification\\NtfSendChannelEvent',
            (e: any) => {
                console.log('event', e);
                queryClient.invalidateQueries({ queryKey: ['client-get-notify-header'] });
            },
        );

        // echo.private('my-private-channel.user.7').listen('PrivateChannelEvent', (e: any) => {});

        return () => {
            echo.leaveChannel(`admin.notify.send.client.${user?.id}`);
        };
    }, [user?.id]);

    useEffect(() => {
        if (data?.success) {
            const count = data?.data?.reduce((count: number, item: any) => {
                if (item.is_read === 0) {
                    return count + 1;
                }
                return count;
            }, 0);
            cbData(count);
        }
    }, [isLoading, data]);

    return (
        <div
            className={cn(
                'max-h-[min((100vh-38px)-100px,734px)] w-full overflow-hidden rounded-[6px] bg-white py-3 shadow-[0_2px_12px_rgba(0,0,0,0.12)]',
            )}
        >
            <div>
                {data?.data?.map((item: any) => {
                    return (
                        <div key={item.id} className="relative max-w-[320px] border-b px-3 py-2 hover:bg-[#d9d9d944]">
                            {item?.title && <h1 className="text-[16px] font-medium">{item?.title}</h1>}
                            <p className="mt-2 text-[14px] text-[#272727]">{item.message}</p>
                            {item.is_read == 0 && (
                                <div className="absolute right-[10px] top-[10px] size-[8px] rounded-full bg-pink-600"></div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default Notification;
