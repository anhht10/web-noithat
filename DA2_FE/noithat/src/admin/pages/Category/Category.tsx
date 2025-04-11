import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ModalCategory from '~/admin/components/Modal/Category/ModalCategory';
import Modal from '~/admin/components/Modal/Modal';
import Search from '~/admin/components/Search';
import Table from '~/admin/components/Table';
import CategoryService from '~/admin/services/CategoryService';
import Button from '~/components/Button/Button';
import Checkbox from '~/components/Checkbox/Checkbox';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowStart from '~/components/Icons/ArrowStart';
import Message from '~/components/Message/Message';
import SelectBox from '~/components/Select/SelectBox';
import config from '~/config';
import useDebounce from '~/hooks/useDebounce';
import useMutationHook from '~/hooks/useMutationHook';
import { cn } from '~/utils/cn';

const fetchListCategory = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await CategoryService.getCategoryList(params);
};

const numberShows = [5, 10, 20, 30, 40, 100];

function Category() {
    const navigate = useNavigate();
    const [dataModal, setDataModal] = useState<{ id: string; title?: string; description?: string }>();

    const [page, setPage] = useState(1);
    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);
    const [openModal, setOpenModal] = useState(false);
    const [openModalUpdate, setOpenModalUpdate] = useState(false);

    const pageDebounce = useDebounce(page, 150);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-list-categoty', { page: pageDebounce, limit: limit }],
        queryFn: fetchListCategory,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });
    const [show, setShow] = useState(false);

    const queryClient = useQueryClient();

    const mutation = useMutationHook((data: any) => CategoryService.deleteMulty(data), {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['admin-get-list-categoty'] });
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
                <p>Title</p>
            </div>,
            'Status',
            'Count',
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
                                {/* <Image
                                    className="size-14 flex-shrink-0 rounded-[5px]"
                                    // src={buildImageUrl(item?.images?.[0])}
                                    src={images.admin_login}
                                /> */}
                                {item.title}
                            </div>
                        </div>,
                        <div className="max-w-[200px] truncate">{item.status === 1 ? 'true' : 'false'}</div>,
                        <div className="max-w-[200px] truncate">{item.products_count}</div>,
                        item.description,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            navigate(`${config.routes.admin.categories}/${item.slug}`);
                            // setDataModal({ id: item?.id, title: item?.title, description: item?.description });
                            // setOpenModalUpdate(true);
                        } else {
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className="table-categories" />;
    };
    return (
        <div className="relative mx-[25px] flex h-[99.8%] flex-col overflow-hidden">
            <Message isShow={show} data={{ text: 'Create successfully', type: 'Success' }} location="right" />
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">Users</span>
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
                            Add Category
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
                keyid="category-create"
                title={'Add Category'}
                isVisible={openModal}
                onClose={() => setOpenModal(false)}
            >
                <ModalCategory
                    callback={() => {
                        setOpenModal(false);
                        setShow(true);
                        setTimeout(() => {
                            setShow(false);
                        }, 1000);
                    }}
                />
            </Modal>
            <Modal
                keyid="category-update"
                title={'Update Category'}
                isVisible={openModalUpdate}
                onClose={() => setOpenModalUpdate(false)}
            >
                <ModalCategory type="update" data={dataModal} callback={() => setOpenModalUpdate(false)} />
            </Modal>
        </div>
    );
}

export default Category;
