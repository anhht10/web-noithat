import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';

import PostService from '~/client/services/PostService';
import PostCardTop from '~/components/Card/Post/CardPostTop';
import { cn } from '~/utils/cn';
import { buildImageUrl, formatDate } from '~/utils/function';

const fetchListOrders = async ({ queryKey, pageParam }: any) => {
    const param = {};

    return await PostService.getPostList({ limit: 10, page: pageParam, ...param });
};

function Blog() {
    const { ref, inView } = useInView();

    const { data, isLoading, fetchNextPage } = useInfiniteQuery({
        queryKey: ['get-posts-list', {}],
        queryFn: fetchListOrders,
        initialPageParam: 1,
        getNextPageParam: (data) => {
            const cr = data?.meta?.current_page;
            const lt = data?.meta?.last_page;

            return cr != lt ? cr + 1 : null;
        },
    });
    useEffect(() => {
        if (inView) {
            fetchNextPage();
        }
    }, [fetchNextPage, inView]);

    return (
        <div
            className={cn(
                'grid grid-cols-1 gap-x-[14px] gap-y-[14px] px-3',
                'm-540:grid-cols-2',
                'md:grid-cols-3',
                'lg:grid-cols-2',
                'xl:grid-cols-3',
            )}
        >
            {data?.pages?.map((page: any) => {
                return page?.data?.map((item: any) => {
                    return (
                        <PostCardTop
                            allowIncrease={true}
                            key={item.id}
                            data={{
                                id: item.id,
                                slug: item.slug,
                                title: item.title,
                                paragraph: item.content,
                                views: item.views,
                                comments: item.comments,
                                image: buildImageUrl(item.thumbnail),
                                author: {
                                    id: item.user.id,
                                    slug: item.user.slug,
                                    name: item.user.name,
                                },
                                date: formatDate(item.updated_at),
                            }}
                            to={item.slug}
                        />
                    );
                });
            })}
            {isLoading && [1, 2, 3].map((item) => <PostCardTop.Loading key={item} />)}
            <div ref={ref}></div>
        </div>
    );
}

export default Blog;
