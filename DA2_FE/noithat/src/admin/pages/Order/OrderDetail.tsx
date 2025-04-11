import { useQuery, useQueryClient } from '@tanstack/react-query';
import Tippy from '@tippyjs/react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ModalCategory from '~/admin/components/Modal/Category/ModalCategory';
import Modal from '~/admin/components/Modal/Modal';
import ModalOrder from '~/admin/components/Modal/Order/ModalOrder';
import Search from '~/admin/components/Search';
import Table from '~/admin/components/Table';
import OrderService from '~/admin/services/OrderService';
import ProductService from '~/admin/services/ProductService';
import Button from '~/components/Button/Button';
import Checkbox from '~/components/Checkbox/Checkbox';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowStart from '~/components/Icons/ArrowStart';
import Image from '~/components/Image';
import SelectBox from '~/components/Select/SelectBox';
import config from '~/config';
import useDebounce from '~/hooks/useDebounce';
import useMutationHook from '~/hooks/useMutationHook';
import { cn } from '~/utils/cn';
import { buildImageUrl, formatCurrency, formatDate, formatNumber } from '~/utils/function';

const fetchOrder = async ({ queryKey }: any) => {
    const qr = queryKey[1];

    return await OrderService.getOrder(qr.id);
};

const numberShows = [5, 10, 20, 30, 40, 100];

function OrderDetail() {
    const { id } = useParams();

    const navigate = useNavigate();

    const [page, setPage] = useState(1);
    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);
    const [openModal, setOpenModal] = useState(false);

    const pageDebounce = useDebounce(page, 150);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-order', { id, params: { limit: 10, page: pageDebounce } }],
        queryFn: fetchOrder,
        refetchOnWindowFocus: false,
        enabled: !!id,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();

    const mutation = useMutationHook((data: any) => ProductService.updateP_category(data), {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['admin-get-order'] });
            setCheckedList([]);
        },
    });

    const handleAddItem = (id: number) => {
        setCheckedList((pre) => {
            if (pre.includes(id)) {
                return pre.filter((i) => i !== id);
            } else {
                return [...pre, id];
            }
        });
    };

    const removeFromList = () => {
        if (checkedList.length > 0) {
            const userResponse = confirm(`Do you want to delete ${checkedList.length} collection`);
            // if (userResponse) {
            //     mutation.mutate({
            //         ids: checkedList,
            //         category_id: null,
            //     });
            // }
        }
    };

    useEffect(() => {
        if (data) {
            if (!data.success) {
                navigate(config.routes.admin.notfound);
            }
        }
    }, [isLoading]);

    const renderTable_1 = () => {
        const items = data?.data?.items;

        const col = [
            <div className="flex *:mr-2">
                <p className="ml-2 min-w-[15px]">#</p>
                <p>Name</p>
            </div>,
            'Price',
            'Amount',
            'Total',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            let i = 0;

            rows = items.map((item: any) => {
                return {
                    data: [
                        <div className="flex items-center *:mr-2">
                            <p className="ml-2 min-w-[15px]">{++i}</p>
                            <div className="flex items-center gap-x-2">
                                <p className="text-wrap">{item.product_name}</p>
                            </div>
                        </div>,
                        <div className="max-w-[200px] truncate">
                            {formatNumber(item.price_at_order)}
                            {item.discount_at_order > 0 && <sup>(1)</sup>}
                        </div>,
                        item.quantity,
                        // <Tippy content={item.short_des}>
                        <p className="truncate">{formatNumber(item.total_at_order)}</p>,
                        // </Tippy>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            // navigate(`${config.routes.admin.products}/${item.slug}`);
                        } else {
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className={['table-products', 'order1']} />;
    };

    const renderTable_2 = () => {
        const items = data?.data?.items;

        const col = [
            <div className="flex *:mr-[13px]">
                <Checkbox
                    className={{ label: '!mr-[5px] px-[8px]', box: 'size-[12px]' }}
                    onClick={() => {
                        if (checkedList.length === data?.data?.length) {
                            setCheckedList([]);
                        } else {
                            setCheckedList([]);

                            data.data.forEach((item: any) => {
                                setCheckedList((pre) => [...pre, item.product_id]);
                            });
                        }
                    }}
                    isCheck={checkedList.length === data?.data?.length}
                />
                <p className="min-w-[15px]">#</p>
                <p className="min-w-[15px]">Id</p>
                <p>Name</p>
            </div>,
            'Price',
            'Discount',
            'Amount',
            'Total',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            let i = 0;
            console.log('item', items);

            rows = items.map((item: any) => {
                return {
                    data: [
                        <div className="flex items-center *:mr-[13px]">
                            <Checkbox
                                className={{ label: '!mr-[5px] h-[30px] px-[8px]', box: 'size-[12px]' }}
                                isCheck={checkedList.includes(item.product_id)}
                                onClick={() => {
                                    handleAddItem(item.product_id);
                                }}
                            />
                            <p className="min-w-[15px]">{++i}</p>
                            <p className="min-w-[15px]">{item.product_id}</p>
                            <div className="flex items-center gap-x-2">
                                <Image
                                    className="size-14 flex-shrink-0 rounded-[5px]"
                                    src={buildImageUrl(item?.product_images?.[0])}
                                />
                                <p className="line-clamp-2 truncate text-wrap">{item.product_name}</p>
                            </div>
                        </div>,
                        item.price_at_order != item.price ? (
                            <Tippy
                                content={
                                    <p className="text-xs">
                                        (1):Giá đã thay đổi, giá hiện tại: {formatNumber(item.price)}
                                    </p>
                                }
                            >
                                <div className="max-w-[200px] truncate">{formatNumber(item.price_at_order)}*</div>
                            </Tippy>
                        ) : (
                            <div className="max-w-[200px] truncate">{formatNumber(item.price)}</div>
                        ),
                        item.discount_at_order != item.discount ? (
                            <Tippy
                                content={
                                    <p className="text-xs">
                                        (1):Giảm giá đã thay đổi, hiện tại: {formatNumber(item.discount)}
                                    </p>
                                }
                            >
                                <div className="max-w-[200px] truncate">{formatNumber(item.discount_at_order)}%*</div>
                            </Tippy>
                        ) : (
                            <div className="max-w-[200px] truncate">{formatNumber(item.discount)}%</div>
                        ),

                        item.quantity,
                        // <Tippy content={item.short_des}>
                        <p className="truncate">{formatNumber(item.total_at_order)}</p>,
                        // </Tippy>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            // navigate(`${config.routes.admin.products}/${item.slug}`);
                        } else {
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className={['table-products', 'order2']} />;
    };

    return (
        <div className="mx-[25px] flex h-[99.8%] flex-col">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="text-[#3C3C3C]"> / </span>
                <span className="text-[#3C3C3C]"> Order </span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">{data?.data?.id}</span>
            </h1>
            {/*  */}

            <div className="mt-[20px] grid flex-1 grid-cols-[4.5fr,5.5fr] overflow-hidden rounded-[6px] pr-6">
                {/* <div className="relative flex w-[400px] flex-col rounded-[6px] bg-white p-6 text-[18px] text-black *:my-[6px]">
                    <div className="flex flex-col items-center">
                        <h1 className="text-2xl font-semibold">Shop's name</h1>
                        <p className="text-[15px] font-medium">Address</p>
                        <p>-----------------</p>
                        <h3 className="text-xl font-medium">HÓA ĐƠN THANH TOÁN</h3>
                        <div className="w-full text-[14px]">
                            <p>Số HD: {data?.data.id}</p>
                            <p className="flex justify-between">
                                <span>Ngày in: {formatDate(data?.data.created_at, 'dd/MM/yy')}</span>
                                <span>Giờ in: 10g11p</span>
                            </p>
                            <p>Thu ngân: Admin</p>
                            <p>Khách hàng: {data?.data?.user?.name}</p>
                            <p className="mt-1 text-[16px] font-medium">Đơn hàng:</p>
                        </div>
                        <div className="absolute bottom-11 left-6 right-6 top-[206px] !overflow-x-auto scroll-2">
                            <div className="size-[50px] bg-red-100"></div>
                            <div className="size-[50px] bg-blue-100"></div>
                            <div className="size-[50px] bg-yellow-100"></div>
                            <div className="size-[50px] bg-green-100"></div>
                            <div className="size-[50px] bg-orange-100"></div>
                            <div className="size-[50px] bg-red-100"></div>
                            <div className="size-[50px] bg-blue-100"></div>
                            <div className="size-[50px] bg-green-100"></div>
                        </div>
                    </div>

                    <div className="flex w-full flex-1 justify-center">
                        <Button
                            onClick={() => setOpenModal(true)}
                            primary
                            className="mb-1 mr-2 mt-auto h-10 w-28 rounded-[0] bg-[#6D9BFF] text-[16px] hover:bg-[#5087ff]"
                        >
                            Print
                        </Button>
                        <Button
                            onClick={() => setOpenModal(true)}
                            primary
                            className="mb-1 ml-2 mt-auto h-10 w-28 rounded-[0] text-[16px]"
                        >
                            Update
                        </Button>
                    </div>
                </div> */}
                <div className="relative flex flex-col rounded-[6px] bg-white px-6 py-2 text-[18px] text-black *:my-[6px]">
                    <div className="absolute bottom-[65px] left-4 right-4 top-6 scroll-2">
                        <div className="flex w-full flex-col items-center px-1">
                            <h1 className="text-2xl font-semibold">Shop's name</h1>
                            <p className="text-[15px] font-medium">Address</p>
                            <p>-----------------</p>
                            <h3 className="text-xl font-medium">HÓA ĐƠN THANH TOÁN</h3>
                            <div className="w-full text-sm">
                                <p>Số HD: {data?.data.id}</p>
                                <p className="flex justify-between">
                                    <span>Ngày in: {formatDate(data?.data.created_at, 'dd/MM/yy')}</span>
                                    <span>Giờ in: 10g11p</span>
                                </p>
                                <p>Thu ngân: Admin</p>
                                <p>Khách hàng: {data?.data?.user?.name}</p>
                                <p className="mb-2 mt-1 text-[16px] font-medium">Đơn hàng:</p>
                            </div>
                            <div className="w-full">{renderTable_1()}</div>
                            <div className="w-full">
                                <p className="mt-2 text-[13px] font-light">(1): Sản phẩm được áp dụng mả giảm giá</p>
                                <p className="mt-5 text-right text-[16px]">
                                    Tổng tiền đơn hàng: {formatCurrency(data?.data?.total_price)}
                                    {/* {formatCurrency(
                                        data?.data?.items?.reduce((prev: any, next: any, index: any, array: any) => {
                                            return prev + next.total_at_order;
                                        }, 0),
                                    )} */}
                                </p>
                                <div className="mt-5 w-full">
                                    <div className="flex justify-between font-[320] odd:pr-[36.5px] even:pl-[36.5px]">
                                        <div className="text-sm">
                                            <p>Thông tin ngân hàng</p>
                                            <p>Ngần hang B</p>
                                            <p>Tên tài khoản: Hoang The Anh</p>
                                            <p>Số tài khoản: 123 456 7890</p>
                                        </div>
                                        <div className="text-right text-sm">
                                            <p>webabc@gmail.com</p>
                                            <p>+84 123 456 780</p>
                                            <p>Đà nẵng</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex w-full flex-1 justify-center">
                        <Button
                            onClick={() => setOpenModal(true)}
                            primary
                            className="mr-2 mt-auto h-10 w-28 rounded-[0] bg-[#6D9BFF] text-[16px] hover:bg-[#5087ff]"
                        >
                            Print
                        </Button>
                        <Button
                            onClick={() => setOpenModal(true)}
                            primary
                            className="ml-2 mt-auto h-10 w-28 rounded-[0] text-[16px]"
                        >
                            Update
                        </Button>
                    </div>
                </div>
                <div className="relative ml-5 flex w-full flex-col rounded-[6px] bg-white">
                    <div className="top mx-4 my-3 flex justify-between">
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
                            <div
                                className={cn('opacity-0 transition-opacity', {
                                    '!opacity-100': checkedList.length > 0,
                                })}
                            >
                                <Button
                                    onClick={removeFromList}
                                    disabled={checkedList.length <= 0}
                                    className="!opacity-1 mr-3 min-h-[40px] bg-[#ff7b6d] hover:bg-[#f66555]"
                                >
                                    Delete
                                </Button>
                            </div>
                            <Search className="w-[210px]" />
                        </div>
                    </div>
                    <div className="absolute bottom-11 left-4 right-4 top-16 !overflow-x-auto scroll-2">
                        {renderTable_2()}
                    </div>
                    <div className="absolute bottom-0 left-5 right-5 flex h-11 items-center justify-end border-t-[1px] bg-white">
                        <p className="w-[85px]">
                            <span>{data?.data?.meta?.current_page}</span> - <span>{data?.data?.meta?.to}</span>
                            <i> / </i>
                            <span>{data?.data?.meta?.total}</span>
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
                                if (pageDebounce < data?.data?.meta?.last_page) {
                                    setPage((pre) => pre + 1);
                                }
                            }}
                            disabled={pageDebounce >= data?.data?.meta?.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowRight className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (pageDebounce < data?.data?.meta?.last_page) {
                                    setPage(data?.data?.meta?.last_page);
                                }
                            }}
                            disabled={pageDebounce >= data?.data?.meta?.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowEnd className="h-3" />
                        </Button>
                    </div>
                </div>
            </div>
            {/*  */}
            {data?.data?.id && data?.data?.items && (
                <Modal
                    keyid="order"
                    title={'Update Order'}
                    isVisible={openModal}
                    onClose={() => {
                        setOpenModal(false);
                    }}
                >
                    <ModalOrder id={data?.data?.id} items={data?.data?.items} />
                </Modal>
            )}
        </div>
    );
}

export default OrderDetail;
