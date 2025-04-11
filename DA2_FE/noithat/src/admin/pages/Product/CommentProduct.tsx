import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import CommentService from '~/admin/services/CommentService';
import InputComment from '~/components/Comment/InputComment';
import ShowCmt from '~/components/Comment/Comment';
import { useAppSelector } from '~/redux/hooks';
import { buildImageUrl } from '~/utils/function';
import { images } from '~/assets/images';
import useMutationHook from '~/hooks/useMutationHook';
import ReviewService from '~/admin/services/ReviewService';

interface Props {
    id: number;
}

// const fetchListReview = async ({ queryKey }: any) => {
//     const { id, params } = queryKey[1];

//     return await ReviewService.getReviewByProduct(id, params);
// };

const fetchListReview = async ({ queryKey, pageParam }: any) => {
    const param: { category_ids?: [] } = {};

    const { prdId, params } = queryKey[1];

    return await ReviewService.getReviewByProduct(prdId, { limit: 10, page: pageParam, ...param });
};

function CommentProduct({ id }: Props) {
    const user = useAppSelector((state) => state.user);
    const [txtComment, setTxtComment] = useState('');

    const { data, isLoading, fetchNextPage } = useInfiniteQuery({
        queryKey: ['admin-get-list-review', { prdId: id, params: {} }],
        queryFn: fetchListReview,
        initialPageParam: 1,
        enabled: !!id,
        getNextPageParam: (data) => {
            const cr = data?.meta?.current_page;
            const lt = data?.meta?.last_page;
            const comments = data?.data?.length;
            if (comments < 10) {
                return null;
            }
            return cr != lt ? cr + 1 : null;
        },
        refetchOnWindowFocus: false,
    });

    const queryClient = useQueryClient();
    const mutation = useMutationHook(async (data: any) => await ReviewService.createReview(data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-list-review'] });
            }
        },
    });

    const { ref, inView } = useInView();

    const handleReply = (idReply: number, idUser: any, comment: string) => {
        console.log(idReply, idUser, comment);
        if (!!id) {
            mutation.mutate({
                content: comment,
                product_id: id,
                user_id: idUser,
                parent_id: idReply,
            });
        }
    };

    const handleComment = () => {
        if (!!user.id) {
            mutation.mutate({
                content: txtComment,
                product_id: id,
                user_id: user.id,
            });
        }
        setTxtComment('');
    };

    useEffect(() => {
        if (inView) {
            fetchNextPage();
        }
    }, [fetchNextPage, inView]);

    const renderComments = (comments: any, i: any) => {
        return comments.map((comment: any) => (
            <ShowCmt
                count={comment.all_replies.length}
                className={{ image: comment?.parent_id && 'size-[28px]' }}
                key={comment.id}
                onReply={(userId, content) => {
                    handleReply(comment.id, userId, content);
                }}
                data={{
                    rating: i === 0 ? comment.rating : null,

                    isAdmin: comment.user.isAdmin === 1,
                    content: comment.content,
                    user: { id: comment.user.id, name: comment.user.name, avatar: buildImageUrl(comment.user.avatar) },
                    time: comment.created_at,
                    images: !!comment.images ? comment.images.map((img: any) => ({ src: buildImageUrl(img) })) : [],
                }}
                canreply
            >
                {renderComments(comment.all_replies, 1)}
            </ShowCmt>
        ));
    };

    return (
        <div className="absolute bottom-6 left-4 right-4 top-4 px-3 scroll-2">
            <div className="sticky top-0 z-[1]">
                <InputComment
                    user={{
                        avatar: buildImageUrl(user.avatar),
                        name: user.name,
                    }}
                    value={txtComment}
                    onChange={(e) => {
                        setTxtComment(e.target.value);
                    }}
                    onCancel={() => setTxtComment('')}
                    onSend={handleComment}
                />
            </div>

            <div className="mt-6">
                {data?.pages?.map((page) => {
                    return renderComments(page?.data, 0);
                })}
                <div className="h-[20px]" ref={ref}></div>
                {/* <div className="h-[100px]"></div> */}
            </div>
        </div>
    );
}

export default CommentProduct;
