import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import NotifyService from '~/admin/services/NotifyService';
import OrderService from '~/admin/services/OrderService';
import Button from '~/components/Button/Button';
import ProductCardLeft from '~/components/Card/Prod/ProductCartLeft';
import Loading from '~/components/Loading/Loading';
import Message from '~/components/Message/Message';
import useMutationHook from '~/hooks/useMutationHook';
import { buildImageUrl } from '~/utils/function';

interface Props {
    id: number | undefined;
    idUser: number;
}

const fetchOrder = async ({ queryKey }: any) => {
    const qr = queryKey[1];

    return await OrderService.getOrder(qr.id);
};

function ModalOrderDetail({ id, idUser }: Props) {
    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-order', { id, params: {} }],
        queryFn: fetchOrder,
        refetchOnWindowFocus: false,
        enabled: !!id,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();
    const mutation = useMutationHook((data: any) => OrderService.updateStatus(data.id, data.data), {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['admin-get-orders'] });
            await queryClient.invalidateQueries({ queryKey: ['admin-get-order'] });
        },
    });

    const { data: d, isPending } = mutation;

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleUpdateStatus = () => {
        mutation.mutate({ id, data: { status: 'processing' } });

        NotifyService.createNotify({
            target_user_id: idUser,
            title: 'Tình trạng đơn hàng',
            message: 'Đơn hàng của bạn đang được chuẩn bị',
            user_type: 'admin',
        });
    };

    useEffect(() => {
        if (d) {
            if (d?.success) {
                setMessage({ type: 'Success', text: 'Xác nhận thành công' });
            } else {
                setMessage({ type: 'Warring', text: 'Xác nhận không thành công' });
            }
            handleShowMessage();
        }
    }, [isPending]);
    // console.log(data?.data?.status);

    return (
        <div className="relative max-h-[500px] w-[500px] p-2 pb-0 scroll-2">
            <Message isShow={show} data={{ text: 'Update successfully', type: 'Success' }} />

            <div className="text-[14px]">
                <p>
                    Order ID: <span className="font-light">{data?.data?.id}</span>
                </p>
                <p>
                    User name: <span className="font-light">{data?.data?.user?.name} </span>
                </p>
                <p>Phone: </p>
                <p>Address: </p>
                <p>Thanh toán khi nhận hàng</p>
            </div>
            <div>
                {data?.data?.items?.map((item: any, id: string) => {
                    const {
                        product_id: prod_id,
                        product_name: title,
                        slug,
                        product_images,
                        price,
                        quantity: amount,
                        total_price,
                    } = item;
                    return (
                        <div key={id} className="key={id}">
                            <ProductCardLeft
                                className={{ wrapper: 'mb-2', rigth: 'flex-1' }}
                                data={{
                                    id,
                                    prod_id,
                                    title,
                                    slug,
                                    image: buildImageUrl(product_images?.[0]),
                                    amount,
                                    total_price,
                                    price,
                                }}
                            />
                            <hr />
                        </div>
                    );
                })}
            </div>
            <div className="sticky bottom-0 flex justify-end bg-white pb-1 pt-3">
                {data?.data?.status === 'pending' && (
                    <div className="relative w-max">
                        <Loading isLoading={isPending || isLoading} className="rounded-[6px] backdrop-blur-[1px]">
                            <Button
                                onClick={() => {
                                    handleUpdateStatus();
                                }}
                                primary
                                className="bg-[#6d9bff] p-2 hover:bg-[#5087ff]"
                            >
                                Xác nhận
                            </Button>
                        </Loading>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ModalOrderDetail;
