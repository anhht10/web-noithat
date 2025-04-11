import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { images } from '~/assets/images';
import ReviewService from '~/client/services/ReviewService';
import Button from '~/components/Button/Button';
import { StarIcon } from '~/components/Icons';
import Image from '~/components/Image';
import Loading from '~/components/Loading/Loading';
import Message from '~/components/Message/Message';
import useMutationHook from '~/hooks/useMutationHook';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import Clound from '~/services/Clound';
import { cn } from '~/utils/cn';
import { buildImageUrl } from '~/utils/function';

interface Props {
    data:
        | {
              order_item: number;
              id: number;
              color: { hex: string; id: number; name: string };
              name: string;
              image: string;
          }
        | undefined;
    handsumit: () => void;
}
function ModalReview({ data, handsumit = () => {} }: Props) {
    const user = useAppSelector((state: RootState) => state.user);
    const [hoveredStar, setHoveredStar] = useState(0);
    const [start, setStart] = useState(0);
    const [content, setContent] = useState('');
    const [subimg, setsubimg] = useState<{ url?: any; preView: string; id?: string }[]>([]);

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});
    const [loading, setLoading] = useState(false);

    const handleMouseEnter = (index: any) => {
        setHoveredStar(index);
    };

    const handleMouseLeave = () => {
        setHoveredStar(start);
    };

    const getStarColor = (index: any) => {
        return index <= hoveredStar ? 'text-yellow-500' : 'text-[#e5e7eb]';
    };

    const queryClient = useQueryClient();
    const mutation = useMutationHook(
        async ({ id, data }: any) => {
            return ReviewService.createReview(id, data);
        },
        {
            onSuccess: async (data: any) => {
                if (data.success) {
                    handsumit();
                    await queryClient.invalidateQueries({ queryKey: ['review-unrated'] });
                } else {
                    setMessage({ type: 'Error', text: 'Đánh giá thất bại' });
                    handleShowMessage();
                }

                setLoading(false);
            },
        },
    );

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleSubmit = async () => {
        if (content.trim() !== '') {
            setLoading(true);
            const idsImage = [];
            const formData = new FormData();
            formData.append('upload_preset', 'da2-web');
            for (var i = 0; i < subimg?.length; i++) {
                if (subimg[i].url) {
                    formData.append('file', subimg[i].url);
                    const imageUpload = (await Clound.uploadImage(formData)).public_id;
                    if (imageUpload) {
                        idsImage.push(imageUpload);
                    }
                }
            }
            if (!!user.id && data) {
                mutation.mutate({
                    id: user.id,
                    data: {
                        product_id: data.id,
                        content: content,
                        rating: start,
                        images: idsImage,
                        order_item: data.order_item,
                    },
                });
            }
        }
    };

    return (
        <div className="relative h-[500px] max-h-[650px] w-[380px] px-3 pt-2 scroll-2">
            <Message isShow={show} location="right" data={message} />
            <div className="flex">
                <div className="size-[70px] shrink-0 rounded-[6px] border border-[#9f7a5f]">
                    <Image
                        className="rounded-[6px]"
                        src={!!data?.image ? buildImageUrl(data?.image) : images.default_picture}
                    ></Image>
                </div>
                <div className="flex flex-col overflow-hidden pl-2">
                    <h3 className="mt-[3px] line-clamp-2 font-[360]">{data?.name}</h3>
                    <p className="mt-3 font-light">{data?.color.name}</p>
                </div>
            </div>
            <hr className="my-3" />

            <div className="mb-1 flex items-center justify-center">
                {[1, 2, 3, 4, 5].map((index) => {
                    return (
                        <div
                            key={index}
                            onClick={() => {
                                setStart(index);
                            }}
                            onMouseLeave={handleMouseLeave}
                            onMouseEnter={() => handleMouseEnter(index)}
                        >
                            <StarIcon className={cn('mr-[5px] h-[28px] w-[26px]', getStarColor(index))} />
                        </div>
                    );
                })}
            </div>
            <hr className="my-3" />
            <div>
                <p>Đánh giá (bắt buộc)</p>
                <textarea
                    value={content}
                    onChange={(e) => {
                        setContent(e.target.value);
                    }}
                    className="mt-2 w-full border border-[#9f7a5f] px-2 py-3 font-[340] outline-none scroll-2"
                    rows={4}
                    placeholder="Nội dụng đánh giá của bạn"
                ></textarea>
            </div>
            <div className="">
                <p className="py-2">Chọn ảnh</p>
                <div className="flex h-[110px] min-w-[150px] items-center !overflow-x-scroll rounded-[6px] border border-[#c6c6c6] scroll-2 *:mr-3">
                    <div className="group ml-3 flex size-[90px] min-w-[90px] rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25">
                        <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
                            <p className="">Image</p>
                            <input
                                type="file"
                                hidden
                                onChange={(e) => {
                                    if (e.target.files?.[0]) {
                                        const file = e.target.files[0];
                                        setsubimg([
                                            ...subimg,
                                            { preView: URL.createObjectURL(file), url: file, id: '' },
                                        ]);
                                    }
                                }}
                            />
                            <p className="mt-2 text-[12.25px]">Tải ảnh lên</p>
                        </label>
                    </div>
                    {subimg?.map((item, key) => {
                        return (
                            <div
                                key={key}
                                className="group relative ml-3 flex size-[90px] min-w-[90px] overflow-hidden rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25"
                            >
                                <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
                                    {!!item.preView ? (
                                        <div className="group relative h-full w-full">
                                            <Image className="" src={item.preView} />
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

                                                setsubimg((pre) => {
                                                    const i = pre.map((item, ky) => {
                                                        return ky === key
                                                            ? { preView: URL.createObjectURL(file), url: file, id: '' }
                                                            : item;
                                                    });
                                                    return i;
                                                });
                                            }
                                        }}
                                    />
                                </label>
                                <button
                                    onClick={() => {
                                        const img = subimg;
                                        const newi = img.slice(key, 1);
                                        console.log(newi);

                                        setsubimg((pre) => {
                                            const i = pre.filter((item, ky) => {
                                                return ky !== key;
                                            });
                                            return i;
                                        });
                                    }}
                                    className="absolute right-0 top-0 rounded-[6px] px-2 py-1 hover:bg-red-200"
                                >
                                    x
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="relative mt-8 flex h-[40px] w-full">
                <Loading isLoading={loading}>
                    <Button
                        onClick={handleSubmit}
                        disabled={content.trim() === ''}
                        primary
                        className="h-full w-full bg-[#2052aa] hover:bg-[#193e7d]"
                    >
                        Gửi đánh giá
                    </Button>
                </Loading>
            </div>
        </div>
    );
}

export default ModalReview;
