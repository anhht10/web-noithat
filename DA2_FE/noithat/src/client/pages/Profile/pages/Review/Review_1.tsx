import { useState } from 'react';
import ProductCardRate from '~/components/Card/Prod/ProductCardRate';
import Modal from '~/components/Modal/Modal';
import ModalReview from './ModalReview';
import ReviewService from '~/client/services/ReviewService';
import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import { buildImageUrl } from '~/utils/function';
import Message from '~/components/Message/Message';

const fetch = async ({ queryKey }: any) => {
    const id = queryKey[1];
    return await ReviewService.getUnrated(id);
};

function Review_1() {
    const user = useAppSelector((state: RootState) => state.user);
    const [open, setOpen] = useState<any | undefined>(undefined);

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const { data, isLoading } = useQuery({
        queryKey: ['review-unrated', user.id],
        queryFn: fetch,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
        enabled: !!user.id,
    });

    return (
        <div className=" ">
            <Message className="top-[80px]" isShow={show} location="right" data={message} />
            <div className="grid grid-cols-3 gap-[14px]">
                {data?.data.map((order: any) => {
                    return order.product.map((item: any) => {
                        const color = item.color;
                        return (
                            <div
                                key={`${order.id}-${item.id}_${color.id}`}
                                onClick={() => {
                                    setOpen(item);
                                }}
                            >
                                <ProductCardRate
                                    data={{ name: item.name, color: color.name, image: buildImageUrl(item.image) }}
                                ></ProductCardRate>
                            </div>
                        );
                    });
                })}
            </div>

            <Modal keyid="color" title={'Rate'} isVisible={!!open} onClose={() => setOpen(undefined)}>
                <ModalReview
                    handsumit={() => {
                        setOpen(undefined);
                        setMessage({ text: 'Đánh giá thành công', type: 'Success' });
                        handleShowMessage();
                    }}
                    data={open}
                />
            </Modal>
        </div>
    );
}

export default Review_1;
