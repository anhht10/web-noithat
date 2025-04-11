import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CommentService from '~/client/services/CommentService';
import PostService from '~/client/services/PostService';
import InputComment from '~/components/Comment/InputComment';
import { CalendarDay } from '~/components/Icons';
import Image from '~/components/Image';
import config from '~/config';
import useDebounce from '~/hooks/useDebounce';
import { useAppSelector } from '~/redux/hooks';
import { buildImageUrl, formatDate } from '~/utils/function';
import Comment from './Comment';
import useMutationHook from '~/hooks/useMutationHook';

const fetchPost = async ({ queryKey }: any) => {
    const params = queryKey[1];
    console.log('param', params);

    return await PostService.getPost(params.slug);
};

const fetchCommnetList = async ({ queryKey }: any) => {
    const { id, params } = queryKey[1];

    return await CommentService.getCommentList(id, params);
};
function DetailBlog() {
    const { slug } = useParams();

    const user = useAppSelector((state) => state.user);

    const [commnet, setComment] = useState('');
    const [reviewPage, setReviewPage] = useState(1);
    const reviewPageDebounce = useDebounce(reviewPage, 150);

    const navigate = useNavigate();

    const { data, isLoading } = useQuery({
        queryKey: ['get-post', { slug }],
        queryFn: fetchPost,
        enabled: !!slug,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    useEffect(() => {
        if (!!data) {
            if (!data?.success) {
                navigate(config.routes.client[404]);
            } else {
                console.log(data?.user);
            }
        }
    }, [isLoading]);

    const queryClient = useQueryClient();
    const mutation = useMutationHook(async (data: any) => await CommentService.createComment(data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-post-comment'] });
            }
        },
    });

    const handleComment = () => {
        if (!!user.id) {
            mutation.mutate({
                content: commnet,
                post_id: data?.data?.id,
                user_id: user.id,
            });
        }
        setComment('');
    };

    return (
        <div className="px-5">
            <div className="flex">
                <div className="size-10 overflow-hidden rounded-full">
                    <Image
                        src={
                            !!data?.data?.user?.avatar
                                ? buildImageUrl(data?.data?.user?.avatar)
                                : data?.data?.user?.avatar
                        }
                    />
                </div>

                <div className="ml-2">
                    <div className="flex flex-col text-black">
                        <p className="font-normal">{data?.data?.user?.name}</p>
                        <p className="mt-1 flex items-center text-[14px] font-light">
                            <CalendarDay className="size-[15px]" />
                            {formatDate(data?.data?.created_at)}
                        </p>
                    </div>
                </div>
            </div>
            <h1 className="mt-3 text-lg font-normal">{data?.data?.title}</h1>

            <div className="ck-content" dangerouslySetInnerHTML={{ __html: data?.data.content }} />

            <div>
                <h1 className="mb-2 mt-5 text-[18px] font-normal text-[#3e3e3e]">Commnet</h1>
                {!!user.email ? (
                    <InputComment
                        className={{ image: 'size-[36px]' }}
                        user={{
                            avatar: buildImageUrl(user.avatar),
                            name: user.name,
                        }}
                        value={commnet}
                        onChange={(e) => {
                            setComment(e.target.value);
                        }}
                        onCancel={() => setComment('')}
                        onSend={handleComment}
                    />
                ) : (
                    // </div>
                    <h1 className="text-[#444444]">Đăng nhập để bình luận....</h1>
                )}

                <div className="mt-6">
                    {data?.data?.id && <Comment id={data?.data?.id} authorId={data?.data?.user?.id} />}
                </div>
            </div>
        </div>
    );
}

export default DetailBlog;
