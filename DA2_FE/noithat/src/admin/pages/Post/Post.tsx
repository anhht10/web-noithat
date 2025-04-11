import { useQuery, useQueryClient } from '@tanstack/react-query';
import Tippy from '@tippyjs/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Search from '~/admin/components/Search';
import Status from '~/admin/components/Status/Status';
import Table from '~/admin/components/Table';
import PostService from '~/admin/services/PostService';
import ProductService from '~/admin/services/ProductService';
import Button from '~/components/Button/Button';
import Checkbox from '~/components/Checkbox/Checkbox';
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
import { buildImageUrl, formatDate } from '~/utils/function';
import Detail from './Detail';
import Modal from '~/admin/components/Modal/Modal';
import Message from '~/components/Message/Message';

const fetchListPosts = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await PostService.getPostList(params);
};

const numberShows = [5, 10, 20, 30, 40, 100];

function Post() {
    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});
    const [loadingId, setLoadingId] = useState(undefined);

    const navigate = useNavigate();

    const config_status = ['pending', 'approved', 'refused'];

    const [page, setPage] = useState(1);
    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);

    const [openId, setOpenId] = useState<{ slug: string; id: number } | undefined>();

    const pageDebounce = useDebounce(page, 150);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-posts', { page: pageDebounce, limit: limit }],
        queryFn: fetchListPosts,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();

    const mutation = useMutationHook((data: any) => PostService.deleteMulty(data), {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['admin-get-posts'] });
            setCheckedList([]);
        },
    });

    const mutation2 = useMutationHook(async ({ id, data }: any) => PostService.updateStatusPost(id, data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-posts'] });
            }
        },
    });

    const { isPending: ud_status_pending } = mutation2;

    useEffect(() => {
        echo.private('admin.post.add').listen('Admin\\Post\\AddChannelEvent', (e: any) => {
            queryClient.setQueryData(['admin-get-posts', { page: pageDebounce, limit: limit }], (oldOrders: any) => {
                const data = [...oldOrders.data, e.post];
                return { ...oldOrders, data: data };
            });
        });

        return () => {
            echo.leaveChannel('admin.post.add');
        };
    }, []);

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
            'Author',
            'Views',
            'Create at',
            'Status',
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
                            <div className="!mr-[4px] flex gap-x-2">
                                <Image
                                    className="size-[70px] flex-shrink-0 rounded-[5px]"
                                    src={buildImageUrl(item.thumbnail)}
                                />
                                <Tippy content={item.title}>
                                    <p className="line-clamp-2 truncate text-wrap font-[450]">{item.title}</p>
                                </Tippy>
                            </div>
                        </div>,
                        <div className="flex items-center *:mr-[13px]">
                            <div className="flex items-center gap-x-2">
                                <Image
                                    className="size-10 flex-shrink-0 rounded-full"
                                    src={buildImageUrl(item.user.avatar)}
                                />
                                {item.user.name}
                            </div>
                        </div>,
                        <div className="max-w-[200px] truncate">{item.views}</div>,
                        <div className="max-w-[200px] truncate">{formatDate(item.created_at)}</div>,
                        <div className="flex">
                            <div
                                className="pr-1"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (!(item.status === config_status[1])) {
                                        console.log({ slug: item.slug, id: item.id });

                                        setOpenId({ slug: item.slug, id: item.id });
                                    }
                                }}
                            >
                                <Status
                                    type={
                                        item.status === config_status[1]
                                            ? 'Paid'
                                            : item.status === config_status[0]
                                              ? 'Processing'
                                              : item.status === config_status[3]
                                                ? 'Cancelled'
                                                : 'Fail'
                                    }
                                    text={item.status}
                                />
                            </div>
                            |
                            <div className="relative pl-1">
                                <Loading
                                    isLoading={loadingId === item.id && ud_status_pending}
                                    className="left-1 rounded-[6px] backdrop-blur-[1px]"
                                >
                                    <div
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (item.status !== config_status[2]) {
                                                if (config_status[0]) {
                                                    mutation2.mutate({
                                                        id: item.id,
                                                        data: {
                                                            status: 'refused',
                                                        },
                                                    });
                                                } else {
                                                    mutation2.mutate({
                                                        id: item.id,
                                                        data: {
                                                            status: 'pending',
                                                        },
                                                    });
                                                }
                                            }
                                            setLoadingId(item.id);
                                        }}
                                    >
                                        <Status
                                            type={
                                                item.status === 'pending' || item.status === config_status[1]
                                                    ? 'Cancelled'
                                                    : 'Undefined'
                                            }
                                            text={
                                                item.status === config_status[0]
                                                    ? 'refuse'
                                                    : item.status === config_status[1]
                                                      ? 'take down'
                                                      : 'refused'
                                            }
                                        />
                                    </div>
                                </Loading>
                            </div>
                        </div>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            navigate(`${config.routes.admin.post}/${item.slug}`);
                        } else {
                            console.log(2);
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className="table-post" />;
    };

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    return (
        <div className="relative mx-[25px] flex h-[99.8%] flex-col overflow-hidden">
            <Message className="mt-[60px]" isShow={show} location="right" data={message} />
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">Posts</span>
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
                            to={config.routes.admin.postcreate}
                            primary
                            className="mr-3 flex min-h-[40px] items-center bg-[#6D9BFF] hover:bg-[#5087ff]"
                            // onClick={() => navigate()}
                        >
                            Add new news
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
            <Modal hideClickOutside title={'Add Product'} isVisible={!!openId} onClose={() => setOpenId(undefined)}>
                <Detail
                    slug={openId?.slug}
                    id={openId?.id}
                    cb={(data: any) => {
                        if (data) {
                            setMessage(data);
                            handleShowMessage();
                        }
                        setOpenId(undefined);
                    }}
                />
            </Modal>
        </div>
    );
}

export default Post;
