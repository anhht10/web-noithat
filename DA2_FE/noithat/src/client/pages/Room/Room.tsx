import { useInfiniteQuery } from '@tanstack/react-query';
import { Fragment, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { Link, useNavigate } from 'react-router-dom';
import RoomService from '~/client/services/RoomService';
import { images } from '~/assets/images';
import Banner from '~/client/components/Banner/Banner';
import Image from '~/components/Image';
import config from '~/config';
import { cn } from '~/utils/cn';
import { buildImageUrl } from '~/utils/function';

import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const fetRoom = async ({ queryKey, pageParam }: any) => {
    const param: { category_ids?: [] } = {};

    // const { postId, params } = queryKey[1];

    return await RoomService.getRoomList({ limit: 10, page: pageParam, ...param });
};

function Room() {
    const navigate = useNavigate();
    const { data, isLoading, fetchNextPage } = useInfiniteQuery({
        queryKey: ['client-get-room', { params: {} }],
        queryFn: fetRoom,
        initialPageParam: 1,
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
    const { ref, inView } = useInView();

    useEffect(() => {
        if (inView) {
            fetchNextPage();
        }
    }, [fetchNextPage, inView]);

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
                            className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                            to={config.routes.client.home}
                        >
                            Home
                        </Link>{' '}
                        <span className="font-normal text-[#f1a12d]">/ rooms</span>
                    </p>
                </div>
            </div>
            <div className="mx-auto flex max-w-max-w-content px-3 pb-[50px] pt-4">
                <section className="py-[15px]">
                    <div
                        className={cn(
                            'mx-auto grid max-w-max-w-content grid-cols-1 gap-x-[15px] gap-y-[15px] px-3',
                            'm-540:grid-cols-2',
                            'md:grid-cols-3 md:gap-x-[15px] md:gap-y-[15px]',
                            'lg:grid-cols-4 lg:gap-x-[10px] lg:gap-y-[10px]',
                            'xl:gap-x-[41px] xl:gap-y-[34px]',
                        )}
                    >
                        {data?.pages?.map((page: any) => {
                            return page?.data?.map((item: any) => {
                                return (
                                    <Fragment key={item.id}>
                                        <div
                                            onClick={() => {
                                                navigate(`${config.routes.client.room[0]}/${item.slug}`);
                                            }}
                                            className={cn(
                                                'group relative flex h-[289px] w-full flex-col items-center overflow-hidden border bg-white p-[23px_40px]',
                                            )}
                                        >
                                            <div
                                                className="absolute top-full z-[1] h-full w-full bg-cover bg-center transition-all group-hover:top-0"
                                                style={{ backgroundImage: `url('${buildImageUrl(item.image)}')` }}
                                            ></div>

                                            <div
                                                // onClick={() => handleNavige(config.routes.client.home)}
                                                className="relative z-[2] flex flex-col items-center"
                                            >
                                                {/* <BedIcon className="" /> */}
                                                <Image
                                                    className="size-[100px] w-auto"
                                                    src={buildImageUrl(item.icon)}
                                                    alt=""
                                                />
                                                <h4 className="mb-[15.7px] mt-[23.5px] text-xl font-semibold">
                                                    {item.name}
                                                </h4>
                                                <p className="line-clamp-6 text-justify">{item.description}</p>
                                            </div>
                                            <div className="absolute bottom-full z-[3] flex h-full w-full flex-col items-center bg-black bg-opacity-45 leading-[1] transition-all group-hover:bottom-0">
                                                <p className="m-[110px_0_55.65px] text-center text-[35px] font-semibold text-white">
                                                    {item.products_count}+
                                                    <br />
                                                    <span className="text-[#ECBC76]">Model</span>
                                                </p>
                                                <Link
                                                    to={'/'}
                                                    className="mb-[5px] font-medium text-white underline-offset-0 transition-all hover:text-primary hover:underline hover:underline-offset-4"
                                                >
                                                    go to
                                                </Link>
                                                <div
                                                    className={cn(
                                                        'relative h-[2px] w-[170px] bg-white',
                                                        'before:absolute before:right-0 before:top-[-3px] before:h-2 before:w-2 before:rotate-45 before:border-r-2 before:border-t-2 before:border-white before:content-[""]',
                                                    )}
                                                ></div>
                                            </div>
                                        </div>
                                    </Fragment>
                                );
                            });
                        })}

                        {isLoading &&
                            [1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className={cn(
                                        'relative flex h-[289px] w-full flex-col items-center overflow-hidden border bg-white p-[23px_40px]',
                                    )}
                                >
                                    <div className="relative z-[2] flex flex-col items-center">
                                        <div className="size-[100px]">
                                            <Skeleton className="h-full" />
                                        </div>
                                        <h4 className="mb-[15.7px] mt-[23.5px] text-xl font-semibold">
                                            <Skeleton height={28} width={100} />
                                        </h4>
                                        <p className="line-clamp-5 text-justify">
                                            <Skeleton height={10} width={200} count={5} />
                                        </p>
                                    </div>
                                </div>
                            ))}

                        <div ref={ref}></div>
                    </div>
                </section>
            </div>
        </>
    );
}

export default Room;
