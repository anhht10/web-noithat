import { Link, useNavigate } from 'react-router-dom';
import Nav from '../../components/Sidebar/Nav';
import Sidebar from '../../components/Sidebar/Sidebar';
import config from '~/config';
import Image from '~/components/Image';
import CardPost from '~/components/Card/Post/CardPost';
import { images } from '~/assets/images';
import PostCardTop from '~/components/Card/Post/CardPostTop';
import ArrowRight from '~/components/Icons/ArrowRight';
import Button from '~/components/Button/Button';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import Modal from '~/components/Modal/Modal';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowStart from '~/components/Icons/ArrowStart';
import Table from '~/admin/components/Table';
import Status from '~/admin/components/Status/Status';
import Loading from '~/components/Loading/Loading';
import { buildImageUrl, formatDate } from '~/utils/function';
import Tippy from '@tippyjs/react';
import Checkbox from '~/components/Checkbox/Checkbox';
import { useState } from 'react';
import useDebounce from '~/hooks/useDebounce';
import { useQuery } from '@tanstack/react-query';
import PostService from '~/client/services/PostService';
import { useAppSelector } from '~/redux/hooks';
import AddPost from '~/components/Modal/Post/AddPost';
import Detail from '~/components/Modal/Post/Detail/Detail';

const fetchListPosts = async ({ queryKey }: any) => {
    const { id, params } = queryKey[1];

    return await PostService.getOwnPostList(id, params);
};

function Blog() {
    const user = useAppSelector((state) => state.user);
    const navigate = useNavigate();

    const config_status = ['pending', 'approved', 'refused'];

    const [page, setPage] = useState(1);
    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);
    const [openModal, setOpenModal] = useState(false);

    const [openModalDetail, setOpenModalDetail] = useState<{ name: string; slug: string | undefined }>();

    const pageDebounce = useDebounce(page, 150);

    const { data, isLoading } = useQuery({
        queryKey: ['own-get-posts', { id: user.id, params: { page: pageDebounce, limit: limit } }],
        queryFn: fetchListPosts,
        refetchOnWindowFocus: false,
        enabled: !!user.id,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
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
                // mutation.mutate(checkedList);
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
            'Comments',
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
                        <div className="max-w-[200px] truncate">{item.comments_count}</div>,

                        <div className="max-w-[200px] truncate">{item.views}</div>,
                        <div className="max-w-[200px] truncate">{formatDate(item.created_at)}</div>,
                        <div className="flex">
                            <div
                                className="pr-1"
                                onClick={(e) => {
                                    e.stopPropagation();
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
                            {!(item.status === config_status[0]) && (
                                <>
                                    |
                                    <div className="relative pl-1">
                                        <Loading isLoading={false} className="left-1 rounded-[6px] backdrop-blur-[1px]">
                                            <div
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                            >
                                                <Status
                                                    type={item.status === config_status[1] ? 'Cancelled' : 'Undefined'}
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
                                </>
                            )}
                        </div>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            setOpenModalDetail({ name: item.title, slug: item.slug });
                            // navigate(`${config.routes.admin.post}/${item.slug}`);
                        } else {
                            // console.log(2);
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className="my-table-post" />;
    };

    return (
        <>
            <div className="pt-[90px]">
                <div className="mb-[13px] h-10 w-full bg-[#f9f9f9]">
                    <div className="mx-auto flex h-full max-w-max-w-content items-center px-3">
                        <p className="font-light">
                            <Link
                                className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                                to={config.routes.client.home}
                            >
                                Home
                            </Link>{' '}
                            /{' '}
                            <Link
                                className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                                to={config.routes.client.meprofile}
                            >
                                me
                            </Link>{' '}
                            <span className="font-normal text-[#f1a12d]">/ blog</span>
                        </p>
                    </div>
                </div>
            </div>
            <div className="mx-auto flex max-w-max-w-content px-3 pb-[50px] pt-4">
                <Sidebar>
                    <Nav></Nav>
                </Sidebar>
                <section className="ml-[28px] flex-1">
                    <header className="z-[1] mb-3 flex items-center justify-between bg-white/90 px-2 py-2 backdrop-blur-sm">
                        <h3 className="text-xl">Bài viết của tôi</h3>
                        <Button
                            primary
                            className="mr-3 flex min-h-[34px] items-center bg-[#6D9BFF] hover:bg-[#5087ff]"
                            onClick={() => setOpenModal(true)}
                        >
                            Thêm bài viết
                        </Button>
                    </header>
                    <div className="relative border">
                        <div className="h-[400px] overflow-x-auto scroll-2">{renderTable()}</div>
                        <div className="bottom-0 left-5 right-5 flex h-11 items-center justify-end border-t-[1px] bg-white">
                            <p className="w-[85px]">
                                <span>{data?.meta?.current_page}</span> - <span>{data?.meta?.to}</span>
                                <i> / </i>
                                <span>{data?.meta?.total}</span>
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
                                    if (pageDebounce < data?.meta?.last_page) {
                                        setPage((pre) => pre + 1);
                                    }
                                }}
                                disabled={pageDebounce >= data?.meta?.last_page}
                                className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                            >
                                <ArrowRight className="h-3" />
                            </Button>
                            <Button
                                onClick={() => {
                                    if (pageDebounce < data?.meta?.last_page) {
                                        setPage(data?.meta?.last_page);
                                    }
                                }}
                                disabled={pageDebounce >= data?.meta?.last_page}
                                className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                            >
                                <ArrowEnd className="h-3" />
                            </Button>
                        </div>
                        <Modal
                            keyid="me-blog"
                            title={'Add Blog'}
                            isVisible={!!openModal}
                            onClose={() => setOpenModal(false)}
                        >
                            <AddPost />
                        </Modal>

                        <Modal
                            keyid="me-blog-detail"
                            title={openModalDetail?.name}
                            isVisible={!!openModalDetail?.slug}
                            onClose={() => setOpenModalDetail({ name: '', slug: undefined })}
                        >
                            <Detail slug={openModalDetail?.slug} />
                        </Modal>
                    </div>
                </section>
            </div>
        </>
    );
}

export default Blog;
