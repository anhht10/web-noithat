import { useQuery, useQueryClient } from '@tanstack/react-query';
import PostService from '~/admin/services/PostService';
import Button from '~/components/Button/Button';
import { CalendarDay } from '~/components/Icons';
import Image from '~/components/Image';
import Loading from '~/components/Loading/Loading';
import useMutationHook from '~/hooks/useMutationHook';
import { buildImageUrl, formatDate } from '~/utils/function';

const fetchPost = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await PostService.getPost(params.slug);
};

function Detail({ id, slug, cb = () => {} }: any) {
    console.log(slug);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-post-detail', { slug }],
        queryFn: fetchPost,
        enabled: !!slug,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();
    const mutation = useMutationHook(async (data: any) => PostService.updateStatusPost(id, data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-posts'] });
                cb({ text: 'The article has been published.', type: 'Success' });
            } else {
                cb({ text: 'The article has been published.', type: 'Error' });
            }
        },
    });

    const { isPending } = mutation;

    const handle = () => {
        mutation.mutate({ status: 'approved' });
    };
    return (
        <div className="h-[600px] w-[760px] scroll-2">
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
            {/* <Link to={`${config.routes.client.blog[0]}/${slug}`} className="flex flex-col items-center">
            <div className="w-full">
                <Image className="shadow-[0_0_10px_#9c9c9c]" alt="hi" src={buildImageUrl(data?.data?.thumbnail)} />
            </div>
        </Link> */}
            <div className="ck-content" dangerouslySetInnerHTML={{ __html: data?.data.content }} />

            <div className="my-2 h-[0.5px] w-full bg-[#a3a3a3]"></div>
            <div className="flex justify-end px-2 py-2">
                <Button
                    onClick={() => {
                        cb(undefined);
                    }}
                    primary
                    className="ml-2 mt-auto bg-[#c0c0c0] p-2 hover:bg-[#949494cd]"
                >
                    Cancel
                </Button>
                <div className="relative ml-2 overflow-hidden rounded-[6px]">
                    <Loading className="" isLoading={isPending}>
                        <Button onClick={handle} primary className="mt-auto bg-[#6d9bff] p-2 hover:bg-[#5087ff]">
                            Approve
                        </Button>
                    </Loading>
                </div>
            </div>
        </div>
    );
}

export default Detail;
