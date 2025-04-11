import { useQuery, useQueryClient } from '@tanstack/react-query';
import Tippy from '@tippyjs/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NextIcon } from 'yet-another-react-lightbox';
import Map from '~/admin/components/Map/Map';
import Modal from '~/admin/components/Modal/Modal';
import ModalOrderDetail from '~/admin/components/Modal/Order/ModalOrderDetail';
import Status from '~/admin/components/Status/Status';
import Table from '~/admin/components/Table';
import NotifyService from '~/admin/services/NotifyService';
import OrderService from '~/admin/services/OrderService';
import ProductService from '~/admin/services/ProductService';
import Button from '~/components/Button/Button';
import Checkbox from '~/components/Checkbox/Checkbox';
import { Location } from '~/components/Icons';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowStart from '~/components/Icons/ArrowStart';
import Image from '~/components/Image';
import Loading from '~/components/Loading/Loading';
import SelectBox from '~/components/Select/SelectBox';
import config from '~/config';
import echo from '~/echo';
import useDebounce from '~/hooks/useDebounce';
import useMutationHook from '~/hooks/useMutationHook';
import { cn } from '~/utils/cn';
import { buildImageUrl, formatDate, formatNumber } from '~/utils/function';

const fetchListOrders = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await OrderService.getOrderList(params);
};

const numberShows = [5, 10, 20, 30, 40, 100];

function Order() {
    const navigate = useNavigate();
    const [socketId, setSocketId] = useState(null);
    const [loadingId, setLoadingId] = useState(undefined);

    const [openMap, setOpenMap] = useState<[number, number] | null>(null);

    const [page, setPage] = useState(1);

    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);
    const [openModalId, setOpenModalId] = useState<{ idOrder: number | undefined; idUser: any }>({
        idOrder: undefined,
        idUser: -10,
    });

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const pageDebounce = useDebounce(page, 150);

    const [sort, setsort] = useState<boolean>(true);
    const [sortField, setSortField] = useState<string>('created_at');

    const { data, isLoading } = useQuery({
        queryKey: [
            'admin-get-orders',
            { page: pageDebounce, limit: limit, sort: sort ? 'asc' : 'desc', sort_field: sortField },
        ],
        queryFn: fetchListOrders,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();

    const mutation = useMutationHook((data: any) => ProductService.deleteMulty(data), {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['admin-get-orders'] });
            setCheckedList([]);
        },
    });

    const mutation_s = useMutationHook((data: any) => OrderService.updateStatus(data.id, data.data), {
        onSuccess: async () => {},
    });

    const { data: d, isPending: dpending } = mutation_s;

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleUpdateStatus = (id: number, userId: any) => {
        mutation_s.mutate({ id, data: { status: 'canceled' } });

        NotifyService.createNotify({
            target_user_id: userId,
            title: 'Tình trạng đơn hàng',
            message: 'Đơn hàng của bạn đã bị từ chối',
            user_type: 'admin',
        });

        return id;
    };

    const handleAddItem = (id: number) => {
        setCheckedList((pre) => {
            if (pre.includes(id)) {
                return pre.filter((i) => i !== id);
            } else {
                return [...pre, id];
            }
        });
    };

    useEffect(() => {
        echo.connector.pusher.connection.bind('connected', () => {
            setSocketId(echo.connector.pusher.connection.socket_id);
        });

        echo.private('admin.order.update').listen('Admin\\Order\\UpdateChannelEvent', (e: any) => {
            console.log(1);

            queryClient.invalidateQueries({ queryKey: ['admin-get-orders'] });
        });

        echo.private('client.order.add.admin').listen('Client\\Order\\AddOrderChannelEvent', (e: any) => {
            console.log(2);

            queryClient.invalidateQueries({ queryKey: ['admin-get-orders'] });
        });

        echo.private('client.order.update.admin').listen('Client\\Order\\UpdateOrderEvent', (e: any) => {
            console.log(3);

            queryClient.invalidateQueries({ queryKey: ['admin-get-orders'] });
        });

        return () => {
            echo.leaveChannel('admin.order.update');
            echo.leaveChannel('client.order.add.admin');
            echo.leaveChannel('client.order.update.admin');
        };
    }, []);

    const handleDelete = () => {
        if (checkedList.length > 0) {
            const userResponse = confirm(`Do you want to delete ${checkedList.length} collection`);
            if (userResponse) {
                mutation.mutate(checkedList);
            }
        }
    };

    const renderTable = () => {
        const col = [
            <div className="flex *:mr-[13px]">
                <Checkbox
                    className={{ label: '!mr-[6px] px-[8px]', box: 'size-[12px]' }}
                    onClick={() => {
                        if (checkedList.length === data?.data?.length) {
                            setCheckedList([]);
                        } else {
                            setCheckedList([]);

                            data.data.forEach((item: any) => {
                                setCheckedList((pre) => [...pre, item.id]);
                            });
                        }
                    }}
                    isCheck={checkedList.length === data?.data?.length}
                />
                <p className="min-w-[15px]">#</p>
                <p className="min-w-[15px]">Id</p>
                <p>Customer</p>
            </div>,
            <div
                onClick={() => {
                    setSortField('total_price');
                    setsort((pre) => !pre);
                }}
                className="flex items-center"
            >
                Total
                {sortField == 'total_price' && <NextIcon className={cn('size-4', sort ? '-rotate-90' : 'rotate-90')} />}
            </div>,
            <div
                onClick={() => {
                    setSortField('created_at');
                    setsort((pre) => !pre);
                }}
                className="flex items-center"
            >
                Order Date
                {sortField == 'created_at' && <NextIcon className={cn('size-4', sort ? '-rotate-90' : 'rotate-90')} />}
            </div>,
            'Address',
            'Status',
            'loc',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            let i = data.meta?.from - 1;
            rows = data.data.map((item: any) => {
                const stus = item.status;

                return {
                    data: [
                        <div className="flex items-center *:mr-[13px]">
                            <Checkbox
                                className={{ label: '!mr-[6px] h-[30px] px-[8px]', box: 'size-[12px]' }}
                                isCheck={checkedList.includes(item.id)}
                                onClick={() => {
                                    handleAddItem(item.id);
                                }}
                            />
                            <p className="min-w-[15px]">{++i}</p>
                            <p className="min-w-[15px]">{item.id}</p>
                            <div className="flex items-center gap-x-2">
                                <Image
                                    className="size-9 flex-shrink-0 rounded-full"
                                    src={buildImageUrl(item.user.avatar)}
                                    // src={buildImageUrl(item?.images?.[0])}
                                />
                                {item.user.name}
                            </div>
                        </div>,
                        <div className="max-w-[200px] truncate">{formatNumber(item.total_price)}</div>,
                        <div className="max-w-[200px] truncate">{formatDate(item.created_at)}</div>,
                        <Tippy content={item.shipping_address}>
                            <p className="truncate">{item.shipping_address}</p>
                        </Tippy>,
                        stus === 'returned' ? (
                            <>
                                <Status type={'Fail'} text={'returned'} />
                            </>
                        ) : (
                            <div className="flex">
                                <div
                                    className="pr-1"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                    }}
                                >
                                    <Status
                                        type={
                                            stus === 'completed'
                                                ? 'Paid'
                                                : stus === 'pending' || stus === 'processing'
                                                  ? 'Processing'
                                                  : stus === 'canceled'
                                                    ? 'Cancelled'
                                                    : 'Fail'
                                        }
                                        text={item.status}
                                    />
                                </div>
                                |
                                <div
                                    className="px-1"
                                    onClick={(e) => {
                                        e.stopPropagation();

                                        setOpenModalId({ idOrder: item.id, idUser: item.user.id });
                                    }}
                                >
                                    <Status
                                        type={
                                            stus === 'pending'
                                                ? 'Processing'
                                                : stus === 'completed' || stus === 'processing'
                                                  ? 'Paid'
                                                  : 'Undefined'
                                        }
                                        text={stus === 'completed' || stus === 'processing' ? 'approved' : 'approve'}
                                    />
                                </div>
                                |
                                <div className="relative pl-1">
                                    <Loading
                                        isLoading={dpending && loadingId === item.id}
                                        className="left-1 rounded-[6px] backdrop-blur-[1px]"
                                    >
                                        <div
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (stus === 'pending' || stus === 'processing') {
                                                    handleUpdateStatus(item.id, item.user.id);
                                                }
                                                setLoadingId(item.id);
                                            }}
                                        >
                                            <Status
                                                type={
                                                    stus === 'pending' || stus === 'processing'
                                                        ? 'Cancelled'
                                                        : 'Undefined'
                                                }
                                                text={'cancel'}
                                            />
                                        </div>
                                    </Loading>
                                </div>
                            </div>
                        ),
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!!item.coordinate) {
                                    setOpenMap(item.coordinate);
                                }
                            }}
                            className="flex size-[30px] items-center justify-center rounded-full bg-[#ffd0b762] hover:bg-[#ffa16e62]"
                        >
                            <Location className="size-[18px] shrink-0 text-[#ff6918]" />
                        </button>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            navigate(`${config.routes.admin.orders}/${item.id}`);
                        } else {
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className="table-products-order" />;
    };

    useEffect(() => {
        if (d) {
            if (d?.success) {
                setMessage({ type: 'Success', text: 'Hủy thành công' });
                // const f = async () => {
                //     await queryClient.invalidateQueries({ queryKey: ['admin-get-orders'] });
                // };
                // f();
            } else {
                setMessage({ type: 'Warring', text: 'Hủy không thành công' });
            }
            handleShowMessage();
        }
    }, [dpending]);

    return (
        <div className="mx-[25px] flex h-[99.8%] flex-col">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">Orders</span>
            </h1>
            <div className="relative mt-[20px] flex-1 overflow-hidden rounded-[6px] bg-white px-6 py-[14px]">
                <div className="top sticky left-5 right-5 z-[6] flex justify-between">
                    <div className="flex items-center">
                        <p className="mr-[5px] text-[14px] font-[377] text-[#7A7A7A]">Showing</p>
                        <SelectBox
                            value={limit}
                            list_item={() => {
                                return (
                                    <div className="">
                                        {numberShows.map((number) => {
                                            return (
                                                <p
                                                    key={number}
                                                    onClick={() => setlimit(number)}
                                                    className="px-3 py-1 text-center hover:bg-[#e9e9e9]"
                                                >
                                                    {number}
                                                </p>
                                            );
                                        })}
                                    </div>
                                );
                            }}
                        />
                    </div>
                    <div className="flex items-center">
                        <div className={cn('opacity-0 transition-opacity', { '!opacity-100': checkedList.length > 0 })}>
                            <Button
                                onClick={handleDelete}
                                disabled={checkedList.length <= 0}
                                className="!opacity-1 mr-3 min-h-[40px] bg-[#ff7b6d] hover:bg-[#f66555]"
                            >
                                Delete
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="absolute bottom-11 left-5 right-5 top-[66px] !overflow-x-auto scroll-2">
                    {renderTable()}
                </div>
                <div className="absolute bottom-0 left-5 right-5 flex h-11 items-center justify-end border-t-[1px] bg-white">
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
            </div>
            <Modal
                keyid="order-detail"
                title={'Order'}
                isVisible={!!openModalId.idOrder}
                onClose={() => setOpenModalId({ idOrder: undefined, idUser: -10 })}
            >
                <ModalOrderDetail id={openModalId.idOrder} idUser={openModalId.idUser} />
            </Modal>

            <Modal keyid="Location" title={'Map'} isVisible={!!openMap} onClose={() => setOpenMap(null)}>
                <Map
                    coordinate={!!openMap ? openMap : [1, 2]}
                    getData={(coordinate, address) => {
                        setOpenMap(null);
                    }}
                />
            </Modal>
        </div>
    );
}

export default Order;
