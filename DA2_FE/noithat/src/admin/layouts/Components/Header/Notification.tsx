import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import NotifyService from '~/admin/services/NotifyService';
import echo from '~/echo';
import { cn } from '~/utils/cn';

const fetchOrder = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await NotifyService.getNotifyList(params);
};
interface Props {
    cbData: (count: number) => void;
}
function Notification({ cbData = (count: number) => {} }: Props) {
    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-notify-header', { limit: 5, page: 1 }],
        queryFn: fetchOrder,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    // const {dt, setDt}

    const queryClient = useQueryClient();
    useEffect(() => {
        echo.private('client.notify.send.admin').listen('Client\\Notification\\NtfSendChannelEvent', (e: any) => {
            console.log('event', e);
            queryClient.invalidateQueries({ queryKey: ['admin-get-notify-header'] });
        });

        return () => {
            echo.leaveChannel('client.notify.send.admin');
        };
    }, []);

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
