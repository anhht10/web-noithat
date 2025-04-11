import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import Status from '~/admin/components/Status/Status';
import Table from '~/admin/components/Table';
import OrderService from '~/client/services/OrderService';
import Button from '~/components/Button/Button';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowStart from '~/components/Icons/ArrowStart';
import Loading from '~/components/Loading/Loading';
import Modal from '~/components/Modal/Modal';
import useDebounce from '~/hooks/useDebounce';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import { formatDate, formatNumber } from '~/utils/function';
import ModalOrderDetail from './ModalOrderDetail';
import NotifyService from '~/client/services/NotifyService';
import useMutationHook from '~/hooks/useMutationHook';
import PaymentService from '~/client/services/PaymentService';
import Message from '~/components/Message/Message';
import Tippy from '@tippyjs/react';
const fetchOrders = async ({ queryKey }: any) => {
    const { iduser, params } = queryKey[1];
    return await OrderService.getOrderList(iduser, params);
};
type Position = [number, number];

const sts = ['completed', 'processing', 'pending', 'canceled', 'failed', 'returned'];
function Processing() {
    const user = useAppSelector((state: RootState) => state.user);

    const [page, setPage] = useState(1);
    const [limit, setlimit] = useState(10);
    const [openModal, setOpenModal] = useState<number | undefined>(undefined);
    const [openModalBuyBack, setOpenModalBuyBack] = useState<number | undefined>(undefined);
    const pageDebounce = useDebounce(page, 150);

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const { data, isLoading } = useQuery({
        queryKey: [
            'client-get-orders',
            { iduser: user.id, params: { page: pageDebounce, limit: limit, status: sts[1] } },
        ],
        queryFn: fetchOrders,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
        enabled: !!user.id,
    });

    const queryClient = useQueryClient();

    const mutation_s = useMutationHook((data: any) => OrderService.updateStatus(data.userId, data.id, data.data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['client-get-orders'] });
            }
        },
    });

    useEffect(() => {
        if (data?.success) {
        }
    }, [isLoading]);

    const handleUpdateStatus = (id: number, userId: any, status: string) => {
        mutation_s.mutate({ id, userId, data: { status: status } });

        NotifyService.createNotify(user.id, {
            title: 'Đơn hàng bị hủy hoặc trả lại',
            message: 'Có đơn hàng vừa bị hủy hoặc được trả lại',
            user_type: 'client',
        });

        return id;
    };

    const { isPending } = mutation_s;

    const [idLd, setidLd] = useState();

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleSummit = async (data: {
        user: { id: Number | undefined; name: string; address: string; phone: number | string; coordinate: Position };
        paymentMethod: { id: number; type: string };
        oderItems: { product_id: number; color_id: number; quantity: number; note: string }[] | any;
        voucherId?: number;
    }) => {
        let status = 'pending';
        const us = data.user;

        const shipping_address = us.address;
        const coordinate = us.coordinate;
        const phone_number = us.phone;
        const items = data.oderItems;
        const dt = {
            status,
            shipping_address,
            phone_number,
            items,
            coordinate,
        };

        if (us.id) {
            const st = await OrderService.createOrder(us.id, dt);

            if (st.success) {
                if (data.paymentMethod.type === 'online') {
                    const url = await PaymentService.createPayment(us.id, st.data.id, {
                        total: st.data.total_price,
                        order_info: 'THANH_TOAN_HOA_DON',
                        return_url: 'http://localhost:5173/me/order',
                    });

                    window.location.href = url.data;

                    return undefined;
                } else {
                    NotifyService.createNotify(user.id, {
                        title: 'Đơn hàng mới',
                        message: 'Có đơn hàng mới vừa được đặt (chưa được thanh toán)',
                        user_type: 'client',
                    });
                    await queryClient.invalidateQueries({ queryKey: ['client-get-orders'] });

                    return { text: 'done', type: 'Success' };
                }
            } else {
                return { text: 'Mặt hàng đã hết', type: 'Error' };
            }
        }

        return { text: 'Đặt hàng thất bại', type: 'Error' };
    };

    useEffect(() => {
        const ft = async () => {
            const params = new URLSearchParams(window.location.search);
            const vnpTransactionStatus = params.get('vnp_TransactionStatus');
            const vnpSecureHash = params.get('vnp_SecureHash');
            const b: { [key: string]: any } = {};
            params.forEach((value, key) => {
                b[key] = value;
            });

            // console.log(b);

            if (vnpTransactionStatus && vnpSecureHash && !!user.id) {
                // Gửi dữ liệu xác thực về backend để kiểm tra
                const paymentData = {
                    vnp_TransactionStatus: vnpTransactionStatus,
                    vnp_SecureHash: vnpSecureHash,
                    vnp_Amount: params.get('vnp_Amount'),
                    vnp_BankCode: params.get('vnp_BankCode'),
                    vnp_CardType: params.get('vnp_CardType'),
                    vnp_OrderInfo: params.get('vnp_OrderInfo'),
                    vnp_PayDate: params.get('vnp_PayDate'),
                    vnp_ResponseCode: params.get('vnp_ResponseCode'),
                    vnp_TmnCode: params.get('vnp_TmnCode'),
                    vnp_TransactionNo: params.get('vnp_TransactionNo'),
                    vnp_TxnRef: params.get('vnp_TxnRef'),
                    vnp_BankTranNo: params.get('vnp_BankTranNo'),
                };

                console.log(paymentData);

                const result = await PaymentService.returnResult(user.id, paymentData);

                if (result.success) {
                    await queryClient.invalidateQueries({ queryKey: ['client-get-orders'] });

                    NotifyService.createNotify(user.id, {
                        title: 'Đơn hàng mới',
                        message: 'Có đơn hàng mới vừa được đặt (đã được thanh toán)',
                        user_type: 'client',
                    });

                    setMessage({ type: 'Success', text: 'Thanh toán thành công' });
                    handleShowMessage();
                } else {
                    setMessage({ type: 'Error', text: 'Thanh toán thất bại' });
                    handleShowMessage();
                }
            }
        };

        ft();
    }, [window.location.search, user]);

    const renderTable = () => {
        const col = [
            <div className="flex *:mr-[13px]">
                <p className="ml-1 min-w-[15px]">#</p>
                <p>Id</p>
            </div>,
            'Total',
            'Phone',
            'Address',
            'Date',
            'Status',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            let i = data.meta?.from - 1;

            rows = data.data.map((item: any) => {
                const stus = item.status;
                // const discount = item.discount;
                // const price = formatNumber(item.price);
                // let priceDis = !!discount ? formatNumber(item.price - (item.price * discount) / 100) : price;

                // const amount = formatNumber(item.amount);
                // const total_price = formatCurrency(item.total_price);
                // console.log(item.discount! > 0);

                return {
                    data: [
                        <div className="flex items-center py-[2px] *:mr-[13px]">
                            <p className="ml-1 min-w-[15px]">{++i}</p>
                        </div>,
                        <div className="max-w-[200px] truncate font-[460]">
                            <span className="text-red-400">
                                {formatNumber(item.total_price)}
                                <sup className="">&#8363;</sup>
                            </span>
                        </div>,
                        item.phone_number,

                        <Tippy content={item.shipping_address}>
                            <p className="truncate">{item.shipping_address}</p>
                        </Tippy>,
                        <div className="max-w-[200px] truncate">{formatDate(item.created_at)}</div>,
                        <div className="flex">
                            <div
                                className="pr-1"
                                onClick={(e) => {
                                    e.stopPropagation();
                                }}
                            >
                                {/* const sts = ['completed', 'processing', 'pending', 'canceled']; */}

                                <Status
                                    type={
                                        stus === sts[0]
                                            ? 'Paid'
                                            : stus === sts[1] || stus === sts[2]
                                              ? 'Processing'
                                              : stus === sts[3]
                                                ? 'Cancelled'
                                                : 'Fail'
                                    }
                                    text={item.status}
                                />
                            </div>
                            |
                            <div className="relative pl-1">
                                <Loading
                                    isLoading={isPending && idLd === item.id}
                                    className="left-1 rounded-[6px] backdrop-blur-[1px]"
                                >
                                    <div
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setidLd(item.id);

                                            if (user?.id) {
                                                if (stus === sts[0] || stus === sts[1] || stus === sts[2]) {
                                                    const status = stus === sts[0] ? 'returned' : 'canceled';
                                                    handleUpdateStatus(item.id, user.id, status);
                                                } else {
                                                    setOpenModalBuyBack(item.id);
                                                }
                                            }
                                        }}
                                    >
                                        <Status
                                            type={
                                                stus === sts[0]
                                                    ? 'Fail'
                                                    : stus === sts[1] || stus === sts[2]
                                                      ? 'Cancelled'
                                                      : 'Paid'
                                            }
                                            text={
                                                stus === sts[0]
                                                    ? 'return'
                                                    : stus === sts[1] || stus === sts[2]
                                                      ? 'cancel'
                                                      : 'buy back'
                                            }
                                        />
                                    </div>
                                </Loading>
                            </div>
                        </div>,
                    ],
                    action: (e: any) => {
                        // handleAddItem(item.id);
                        // navigate(`${config.routes.client.meorder[0]}/${item.id}`);
                        setOpenModal(item.id);
                    },
                };
            });
        }

        return <Table col={col} rows={rows} className="table-products-order-me" />;
    };

    return (
        <div className="relative overflow-hidden border">
            <Message className="" isShow={show} location="right" data={message} />

            <div className="h-[400px] overflow-x-auto scroll-2">{renderTable()}</div>
            <div className="bottom-0 left-5 right-5 flex h-11 items-center justify-end border-t-[1px] bg-white">
                <p className="w-[85px]">
                    <span>{data?.meta.current_page}</span> - <span>{data?.meta.to}</span>
                    <i> / </i>
                    <span>{data?.meta.total}</span>
                </p>
                <Button
                    onClick={() => {
                        if (pageDebounce > 1) {
                            setPage(1);
                        }
                    }}
                    disabled={pageDebounce <= 1}
                    className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                >
                    <ArrowStart className="h-3" />
                </Button>
                <Button
                    onClick={() => {
                        if (pageDebounce > 1) {
                            setPage((pre) => pre - 1);
                        }
                    }}
                    disabled={pageDebounce <= 1}
                    className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                >
                    <ArrowLeft className="h-3" />
                </Button>
                <Button
                    onClick={() => {
                        if (pageDebounce < data?.meta.last_page) {
                            setPage((pre) => pre + 1);
                        }
                    }}
                    disabled={pageDebounce >= data?.meta.last_page}
                    className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                >
                    <ArrowRight className="h-3" />
                </Button>
                <Button
                    onClick={() => {
                        if (pageDebounce < data?.meta.last_page) {
                            setPage(data?.meta.last_page);
                        }
                    }}
                    disabled={pageDebounce >= data?.meta.last_page}
                    className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                >
                    <ArrowEnd className="h-3" />
                </Button>
            </div>
            <Modal keyid="me-order" title={'Add Order'} isVisible={!!openModal} onClose={() => setOpenModal(undefined)}>
                <ModalOrderDetail
                    hasBottom={false}
                    id={openModal}
                    onSummit={() => 'handleSummit'}
                    onClose={() => {
                        setOpenModal(undefined);
                    }}
                />
            </Modal>
            <Modal
                keyid="me-order"
                title={'Add Order'}
                isVisible={!!openModalBuyBack}
                onClose={() => setOpenModalBuyBack(undefined)}
            >
                <ModalOrderDetail
                    id={openModalBuyBack}
                    onSummit={handleSummit}
                    onClose={() => {
                        setOpenModal(undefined);
                    }}
                />
            </Modal>
        </div>
    );
}

export default Processing;
