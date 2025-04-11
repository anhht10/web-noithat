import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PostService from '~/admin/services/PostService';
import Button from '~/components/Button/Button';
import PostCardTop from '~/components/Card/Post/CardPostTop';
import ArrowRight from '~/components/Icons/ArrowRight';
import Image from '~/components/Image';
import Input from '~/components/Input/Input';
import MyCkeditor from '~/components/Input/MyCkeditor';
import Message from '~/components/Message/Message';
import useMutationHook from '~/hooks/useMutationHook';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import Clound from '~/services/Clound';
import { cn } from '~/utils/cn';
import { buildImageUrl, formatDate } from '~/utils/function';
import Comment from './Comment';

const fetchApiPost = async ({ queryKey }: any) => {
    const params = queryKey[1];
    return await PostService.getPost(params.slug);
};

interface Props {
    slug: string | undefined;
}
function Detail({ slug }: Props) {
    const user = useAppSelector((state: RootState) => state.user);

    const [category, setCategory] = useState('');
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [heading, setHeading] = useState('');
    const [imageContent, setImageContent] = useState('');

    const [errTitle, setErrTitle] = useState('');

    const [paragraph, setParagraph] = useState('');

    const [image, setImage] = useState<{ preView?: string; url?: any; id?: string }>({
        preView: '',
        url: null,
        id: '',
    });

    const { data: dt_detail, isLoading } = useQuery({
        queryKey: ['admin-get-post-detail', { slug }],
        queryFn: fetchApiPost,
        refetchOnWindowFocus: false,
        enabled: !!slug,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    useEffect(() => {
        if (dt_detail?.success) {
            const dt = dt_detail.data;
            console.log();
            setContent(dt.content);
            setTitle(dt.title);
            setImage({ id: dt.thumbnail, preView: buildImageUrl(dt.thumbnail), url: null });
            setCategory(dt.category);
        }
    }, [isLoading]);

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const [page, setPage] = useState<1 | 2>(1);

    const mutation = useMutationHook(async (data: any) => PostService.updatePost(data.id, data.data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                setMessage({ type: 'Success', text: 'Update successfully' });
            } else {
                setMessage({ type: 'Error', text: 'Update faild' });
            }
            handleShowMessage();
        },
    });

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const extractCkeditor = (data: string) => {
        const doc = new DOMParser().parseFromString(data, 'text/html');

        const heading = doc.querySelector('h1, h2, h3, h4, h5, h6');
        const frtParagraph = doc.querySelector('p');
        const thumb = doc.querySelector('img');

        const h = heading ? heading.textContent?.trim() : null;
        const p = frtParagraph ? frtParagraph.textContent?.trim() : null;
        const i = thumb ? thumb?.src : null;

        if (title.trim().length <= 0) {
            setHeading(h!);
        }

        if (!!!image?.preView && !!i) {
            setImageContent(i!);
        }

        setParagraph(p!);
    };

    const handleUpdate = async () => {
        if ((!!title.trim() || !!heading.trim()) && !!content.trim() && !!user.id) {
            const t = !!title ? title : heading;
            console.log(t, content);
            const config_status = ['pending', 'approved', 'refused'];

            const d: {
                title: string;
                content: string;
                thumbnail?: string;
                category?: string;
            } = {
                title: t,
                content,
            };

            let imageUpload = '';

            if (image.url) {
                const formData = new FormData();
                formData.append('upload_preset', 'da2-web');
                formData.append('file', image.url);
                imageUpload = (await Clound.uploadImage(formData)).public_id;
                setImage((pre) => {
                    return { ...pre, url: null };
                });
            } else if (imageContent) {
                imageUpload = imageContent;
            }

            if (!!imageUpload) {
                d.thumbnail = imageUpload;
            }

            if (!!category) {
                d.category = category;
            }

            if (dt_detail?.success) {
                mutation.mutate({ id: dt_detail.data.id, data: d });
            }
        } else {
            if (!title.trim() && !heading.trim()) {
                setErrTitle('Không có tiêu đề');
            }
            setMessage({ type: 'Warring', text: 'Cập nhật không thành công' });
            handleShowMessage();
        }
    };

    return (
        <div className="relative mx-[25px] flex h-[99.8%] flex-col overflow-hidden">
            <Message isShow={show} location="right" data={message} />
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="text-[#3C3C3C]">Posts</span>
                <span className="font-medium text-[#000]"> / </span>
                <span
                    onClick={() => {
                        setPage(1);
                    }}
                    className="cursor-pointer font-medium text-[#2876FC]"
                >
                    {title}
                </span>{' '}
                <span
                    onClick={() => {
                        setPage(2);
                    }}
                    className={cn('group cursor-pointer hover:text-[#2876fcd7]', { '!text-[#2876FC]': page === 2 })}
                >
                    <ArrowRight className="mb-[2px] inline-block h-3 w-[7px]" />
                    <ArrowRight className="mb-[2px] inline-block h-3 w-[7px]" />{' '}
                    <span className="underline-offset-0 transition-all group-hover:underline group-hover:underline-offset-2">
                        Comments
                    </span>
                </span>
            </h1>

            <div className="mt-[20px] flex min-w-[1200px] flex-1 rounded-[6px]">
                <div className="relative flex-1 rounded-[6px] bg-white">
                    {page === 1 ? (
                        <div className="absolute bottom-6 left-7 right-4 top-6 scroll-2">
                            <div className="flex w-full pl-1 pr-3">
                                <div className="w-full">
                                    <Input
                                        error={errTitle}
                                        tabIndex={1}
                                        value={title}
                                        onChange={(e) => {
                                            if (!!e.target.value.trim()) {
                                                setTitle(e.target.value);
                                                setErrTitle('');
                                            } else {
                                                setTitle('');
                                                const doc = new DOMParser().parseFromString(content, 'text/html');

                                                const heading = doc.querySelector('h1, h2, h3, h4, h5, h6');

                                                const h = heading ? heading.textContent?.trim() : null;
                                                if (!!h) {
                                                    setHeading(h);
                                                    setErrTitle('');
                                                }
                                            }
                                        }}
                                        className={{
                                            label: 'font-[350]',
                                            input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Title"
                                        placeholder="Title"
                                    />
                                </div>
                                <div className="ml-4 w-full">
                                    <Input
                                        tabIndex={1}
                                        value={category}
                                        onChange={(e) => {
                                            setCategory(e.target.value);
                                        }}
                                        className={{
                                            label: 'font-[350]',
                                            input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Category"
                                        placeholder="Category"
                                    />
                                </div>
                            </div>
                            <div className="mt-[15px] pl-1 pr-3">
                                <h3 className="my-[8px] mt-[25px] text-xl">Thumbnail</h3>
                                <div className="flex">
                                    <div className="group relative flex aspect-[308/248] w-[200px] min-w-[150px] overflow-hidden rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25">
                                        <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
                                            {!!image.preView ? (
                                                <div className="group relative h-full w-full">
                                                    <Image className="" src={image.preView} />
                                                    <div className="absolute bottom-0 left-0 right-0 top-0 hidden items-center justify-center group-hover:flex group-hover:bg-black group-hover:bg-opacity-45 group-hover:backdrop-blur-[1px]">
                                                        <p>Change</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="">Image</p>
                                                    <p className="mt-2 text-[12.25px]">Tải ảnh lên</p>
                                                </>
                                            )}
                                            <input
                                                type="file"
                                                hidden
                                                onChange={(e) => {
                                                    if (e.target.files?.[0]) {
                                                        const file = e.target.files[0];
                                                        setImage({
                                                            preView: URL.createObjectURL(file),
                                                            url: file,
                                                            id: '',
                                                        });
                                                    }
                                                }}
                                            />
                                        </label>
                                        <button
                                            onClick={() => {
                                                setImage({ preView: '', url: null, id: '' });
                                            }}
                                            className="absolute right-0 top-0 rounded-[6px] px-2 py-1 hover:bg-red-200"
                                        >
                                            x
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-[15px] w-full pb-1 pl-1 pr-3">
                                <h1 className="text-lg font-[350] text-black">Description</h1>
                                <div className="mt-1 w-full">
                                    <MyCkeditor
                                        openImage
                                        height="490px"
                                        data={content}
                                        onChange={(data) => {
                                            setContent(data);
                                            extractCkeditor(data);
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        dt_detail?.data?.id && <Comment id={dt_detail?.data?.id} authorId={dt_detail?.data?.user?.id} />
                    )}
                </div>
                <div className="ml-[16.5px] flex flex-col rounded-[6px] bg-white p-6">
                    <p className="mb-[4px] text-xl font-medium">Preview</p>
                    {/* <ProductCard
                        data={{
                            id: 1,
                            title: 'name',
                            price: "!!price ? price : ''",
                            discount: 'discount',
                            sold: '100đ',
                            // rating: "d_product?.data?.rating",
                            // colors: d_color?.data.filter((color: any) => selectedColors.includes(color.id)),
                            // image: image?.preView!,
                        }}
                        className="w-[235px]"
                    /> */}
                    <PostCardTop
                        data={{
                            title: !!title ? title : heading,
                            author: {
                                id: user?.id!,
                                name: user?.name,
                            },
                            paragraph: paragraph,
                            views: !!dt_detail?.data?.views ? dt_detail?.data?.views : 0,
                            date: formatDate(new Date().toLocaleDateString()),
                            image: !!image?.preView ? image?.preView : imageContent,
                            comments: !!dt_detail?.data?.comments ? dt_detail?.data?.comments : 0,
                        }}
                        className="w-[308px]"
                    />
                    <div className="flex flex-1">
                        <Button
                            onClick={() => {
                                handleUpdate();
                            }}
                            primary
                            className="mx-auto mt-auto h-10 w-28 rounded-[0] bg-[#6D9BFF] text-[16px] hover:bg-[#5087ff]"
                        >
                            Update
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Detail;
