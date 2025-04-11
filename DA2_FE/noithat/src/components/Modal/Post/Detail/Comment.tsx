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

interface Props {
    id: number;
    authorId: number;
}

const fetComment = async ({ queryKey, pageParam }: any) => {
    const param: { category_ids?: [] } = {};

    const { postId, params } = queryKey[1];

    return await CommentService.getCommentList(postId, { limit: 10, page: pageParam, ...param });
};
function Comment({ id, authorId }: Props) {
    const user = useAppSelector((state) => state.user);
    const [txtComment, setTxtComment] = useState('');

    const { data, isLoading, fetchNextPage } = useInfiniteQuery({
        queryKey: ['admin-get-post-comment', { postId: id, params: {} }],
        queryFn: fetComment,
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
    const mutation = useMutationHook(async (data: any) => await CommentService.createComment(data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-post-comment'] });
            }
        },
    });

    const { ref, inView } = useInView();

    useEffect(() => {
        if (inView) {
            fetchNextPage();
        }
    }, [fetchNextPage, inView]);

    const handleReply = (idReply: number, idUser: any, comment: string) => {
        console.log(idReply, idUser, comment);
        if (!!id) {
            mutation.mutate({
                content: comment,
                post_id: id,
                user_id: idUser,
                parent_id: idReply,
            });
        }
    };

    const handleComment = () => {
        if (!!user.id) {
            mutation.mutate({
                content: txtComment,
                post_id: id,
                user_id: user.id,
            });
        }
        setTxtComment('');
    };

    const renderComments = (comments: any) => {
        return comments.map((comment: any) => (
            <ShowCmt
                count={comment.all_replies.length}
                className={{ image: comment?.parent_id && 'size-[28px]' }}
                key={comment.id}
                onReply={(userId, content) => {
                    handleReply(comment.id, userId, content);
                }}
                data={{
                    isAuthor: authorId === comment.user.id,
                    isAdmin: comment.user.isAdmin === 1,
                    content: comment.content,
                    user: { id: comment.user.id, name: comment.user.name, avatar: buildImageUrl(comment.user.avatar) },
                    time: comment.created_at,
                }}
                canreply
            >
                {renderComments(comment.all_replies)}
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
                    return renderComments(page?.data);
                })}
                <div className="h-[20px]" ref={ref}></div>
            </div>
        </div>
    );
}

export default Comment;
