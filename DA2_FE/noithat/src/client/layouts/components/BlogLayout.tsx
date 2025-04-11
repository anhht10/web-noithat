import { useQuery } from '@tanstack/react-query';
import { Link, Outlet } from 'react-router-dom';
import { images } from '~/assets/images';
import Banner from '~/client/components/Banner/Banner';
import PostService from '~/client/services/PostService';
import CardPost from '~/components/Card/Post/CardPost';
import config from '~/config';
import { cn } from '~/utils/cn';

const fetchPost = async ({ queryKey }: any) => {
    const params = queryKey[1];
    return await PostService.getPostList(params);
};

function BlogLayout() {
    const { data, isLoading } = useQuery({
        queryKey: ['get-new-post', { limit: 7, page: 1, sort_field: 'created_at', sort: 'desc' }],
        queryFn: fetchPost,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    return (
        <>
            <Banner
                behave={{ wrapper: 'bottom', content: 'right' }}
                hasParalllax={true}
                image={images.bannerShop}
                className={{ wrapper: 'h-[450px]' }}
            ></Banner>
            <div className="mb-[13px] mt-6 h-10 w-full bg-[#f9f9f9]">
                <div className="mx-auto flex h-full max-w-max-w-content items-center px-3">
                    <p className="font-light">
                        <Link
                            to={config.routes.client.home}
                            className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            Home
                        </Link>{' '}
                        <span className="font-normal text-[#f1a12d]">/ blog</span>
                    </p>
                </div>
            </div>
            <section className="bg-white pb-[50px] pt-[25px]">
                {/* */}
                <div
                    className={cn(
                        'mx-auto grid max-w-max-w-content gap-x-[14.5px]',
                        'grid-cols-1',
                        'lg:grid-cols-[782fr_250fr]',
                    )}
                >
                    <div className="">
                        <Outlet />
                    </div>
                    <div className={cn('rounded-[6px] bg-white', 'hidden', 'lg:flex lg:flex-col')}>
                        <h2 className="text-[20px] font-[450]">Recent Posts</h2>
                        <div className="pr-1">
                            {data?.data?.map((item: any) => {
                                return (
                                    <CardPost
                                        key={item.id}
                                        data={{
                                            user: {
                                                name: item.user.name,
                                                slug: item.user.slug,
                                                id: item.user.id,
                                            },
                                            paragraph: item.content,
                                            title: item.title,
                                            date: item.updated_at,
                                            image: item.thumbnail,
                                        }}
                                        className="mt-[20px]"
                                        to={`${config.routes.client.blog[0]}/${item.slug}`}
                                    />
                                );
                            })}
                            {isLoading &&
                                [1, 2, 3, 4, 5, 6].map((item) => <CardPost.Loading key={item} className="mt-[20px]" />)}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default BlogLayout;
