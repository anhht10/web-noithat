import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ModalCategory from '~/admin/components/Modal/Category/ModalCategory';
import Modal from '~/admin/components/Modal/Modal';
import Search from '~/admin/components/Search';
import Table from '~/admin/components/Table';
import CategoryService from '~/admin/services/CategoryService';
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
import { buildImageUrl } from '~/utils/function';

const fetchCategory = async ({ queryKey }: any) => {
    const qr = queryKey[1];

    return await CategoryService.getCategory(qr.slug, qr.params);
};
const numberShows = [5, 10, 20, 30, 40, 100];

function CategoryDetail() {
    const { slug } = useParams();

    const navigate = useNavigate();

    const [page, setPage] = useState(1);
    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);
    const [openModal, setOpenModal] = useState(false);

    const pageDebounce = useDebounce(page, 150);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-category', { slug, params: { limit: 10, page: pageDebounce } }],
        queryFn: fetchCategory,
        refetchOnWindowFocus: false,
        enabled: !!slug,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();

    const mutation = useMutationHook((data: any) => ProductService.updateP_category(data), {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['admin-get-category'] });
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
            if (userResponse) {
                mutation.mutate({
                    ids: checkedList,
                    category_id: null,
                });
            }
        }
    };

    useEffect(() => {
        if (data) {
            if (!data.success) {
                navigate(config.routes.admin.notfound);
            }
        }
    }, [isLoading]);

    const renderTable = () => {
        const col = [
            <div className="flex *:mr-[13px]">
                <Checkbox
                    className={{ label: '!mr-[6px] px-[8px]', box: 'size-[12px]' }}
                    onClick={() => {
                        if (checkedList.length === data?.data?.products?.length) {
                            setCheckedList([]);
                        } else {
                            setCheckedList([]);

                            data?.data?.products?.forEach((item: any) => {
                                setCheckedList((pre) => [...pre, item.id]);
                            });
                        }
                    }}
                    isCheck={checkedList.length === data?.data?.products?.length}
                />
                <p className="min-w-[15px]">#</p>
                <p className="min-w-[15px]">Id</p>
                <p>Name</p>
            </div>,
            'Price',
            'Discount',
            'Quantity',
            'Description',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            if (data?.data?.products) {
                let i = data.data?.meta?.from - 1;
                rows = data.data.products.map((item: any) => {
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
                                <div className="flex items-center gap-x-2 overflow-hidden">
                                    <Image
                                        className="size-14 flex-shrink-0 rounded-[5px]"
                                        src={buildImageUrl(item?.product_colors?.[0]?.images?.[0])}
                                    />
                                    <p className="truncate">{item.name}</p>
                                </div>
                            </div>,
                            <div className="max-w-[200px] truncate">{item.price}</div>,
                            <div className="max-w-[200px] truncate">{item.discount}</div>,
                            item.quantity,
                            <p className="truncate">{item.short_des}</p>,
                        ],
                        action: (e: any) => {
                            if (!e.target.dataset.checkbox) {
                                navigate('/admin/products/' + item.slug);
                            } else {
                                console.log(2);
                            }
                        },
                    };
                });
            }
        }
        return <Table col={col} rows={rows} className="table-products-in-category" />;
    };

    return (
        <div className="mx-[25px] flex h-[99.8%] flex-col">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="text-[#3C3C3C]"> / </span>
                <span className="text-[#3C3C3C]"> Category </span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">{data?.data?.title}</span>
            </h1>
            {/*  */}

            <div className="mt-[20px] flex flex-1 overflow-hidden rounded-[6px] pr-6">
                <div className="flex w-[300px] flex-col rounded-[6px] bg-white p-6 text-[18px] text-black *:my-[6px]">
                    <label htmlFor="user_avatar">
                        <Image
                            className="aspect-[2/1.5] w-full rounded-[6px]"
                            src={buildImageUrl(data?.data?.products?.[0]?.product_colors?.[0]?.images?.[0])}
                        />
                    </label>
                    <h3 className="!text-[24px] font-medium">{data?.data?.title}</h3>
                    <p className="text-[15px] font-normal text-gray-700">
                        Number of products: {data?.data?.products_count}
                    </p>
                    <p className="line-clamp-[13] text-[15px] font-normal leading-4 text-gray-700">
                        {data?.data?.description}
                    </p>

                    <div className="flex w-full flex-1 justify-center">
                        <Button
                            onClick={() => setOpenModal(true)}
                            primary
                            className="mb-1 mt-auto h-10 w-28 rounded-[0] text-[16px]"
                        >
                            Update
                        </Button>
                    </div>
                </div>
                <div className="relative ml-5 flex w-full flex-1 flex-col rounded-[6px] bg-white">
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
                        {renderTable()}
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
            <Modal
                keyid="category-update"
                title={'Add Category'}
                isVisible={openModal}
                onClose={() => {
                    setOpenModal(false);
                }}
            >
                <ModalCategory data={data?.data} type="update" />
            </Modal>
        </div>
    );
}

export default CategoryDetail;
