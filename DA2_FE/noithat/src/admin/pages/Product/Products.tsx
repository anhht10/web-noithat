import { useQuery, useQueryClient } from '@tanstack/react-query';
import Tippy from '@tippyjs/react';
import { memo, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NextIcon } from 'yet-another-react-lightbox';
import Modal from '~/admin/components/Modal/Modal';
import ModalProduct from '~/admin/components/Modal/Product/ModalProduct';
import Search from '~/admin/components/Search';
import Table from '~/admin/components/Table';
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

const fetchListProducts = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await ProductService.getProductList(params);
};

const numberShows = [5, 10, 20, 30, 40, 100];

function Products() {
    const navigate = useNavigate();

    const [page, setPage] = useState(1);
    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);
    const [openModal, setOpenModal] = useState(false);

    const [sort, setsort] = useState<boolean>(true);
    const [sortField, setSortField] = useState<string>('created_at');

    const pageDebounce = useDebounce(page, 150);

    const { data, isLoading } = useQuery({
        queryKey: [
            'admin-get-products',
            { page: pageDebounce, limit: limit, sort: sort ? 'asc' : 'desc', sort_field: sortField },
        ],
        queryFn: fetchListProducts,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();

    const mutation = useMutationHook((data: any) => ProductService.deleteMulty(data), {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['admin-get-products'] });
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

    const handleDelete = () => {
        if (checkedList.length > 0) {
            const userResponse = confirm(`Do you want to delete ${checkedList.length} collection`);
            if (userResponse) {
                mutation.mutate(checkedList);
            }
        }
    };

    const renderTable = () => {
        console.log(data?.data);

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
                <p>Name</p>
            </div>,
            <div
                onClick={() => {
                    setSortField('price');
                    setsort((pre) => !pre);
                }}
                className="flex items-center"
            >
                Price
                {sortField == 'price' && <NextIcon className={cn('size-4', sort ? '-rotate-90' : 'rotate-90')} />}
            </div>,
            <div
                onClick={() => {
                    setSortField('discount');
                    setsort((pre) => !pre);
                }}
                className="flex items-center"
            >
                Discount
                {sortField == 'discount' && <NextIcon className={cn('size-4', sort ? '-rotate-90' : 'rotate-90')} />}
            </div>,
            'Quantity',
            'Description',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            let i = data.meta?.from - 1;
            rows = data.data.map((item: any) => {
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
                                    className="size-14 flex-shrink-0 rounded-[5px]"
                                    src={buildImageUrl(item?.product_colors?.[0]?.images?.[0])}
                                />
                                <Tippy content={item.name}>
                                    <p className="line-clamp-2 truncate text-wrap">{item.name}</p>
                                </Tippy>
                                {/* {item.name} */}
                            </div>
                        </div>,
                        <div className="max-w-[200px] truncate">{formatCurrency(item.price)}</div>,
                        <div className="max-w-[200px] truncate">{formatNumber(item.discount)}</div>,
                        item.quantity,
                        <Tippy content={item.short_des}>
                            <p className="flex h-full items-center truncate">{item.short_des}</p>
                        </Tippy>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            navigate(`${config.routes.admin.products}/${item.slug}`);
                        } else {
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className="table-products" />;
    };

    return (
        <div className="mx-[25px] flex h-[99.8%] flex-col">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">Products</span>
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
                        <Button
                            primary
                            className="mr-3 min-h-[40px] bg-[#6D9BFF] hover:bg-[#5087ff]"
                            onClick={() => setOpenModal(true)}
                        >
                            Add Product
                        </Button>
                        <Search className="w-[210px]" />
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
                keyid="create-product"
                title={'Add Product'}
                isVisible={openModal}
                onClose={() => setOpenModal(false)}
            >
                <ModalProduct />
            </Modal>
        </div>
    );
}

export default memo(Products);
