import { memo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { images } from '~/assets/images';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

import Image from '~/components/Image';
import config from '~/config';
import { cn, cnBind } from '~/utils/cn';

//

import stylesSlide from './Slide.module.scss';

import {
    Achievement,
    ArrowNextIcon,
    ArrowPrevIcon,
    BookDesign,
    LeafIcon,
    QuotationMarks,
    TickIcon,
    WorkerIcon,
} from '~/components/Icons';
import Button from '~/components/Button/Button';
import Banner from '~/client/components/Banner/Banner';
import PostCardTop from '~/components/Card/Post/CardPostTop';
import PostService from '~/client/services/PostService';
import { useQuery } from '@tanstack/react-query';
import { buildImageUrl, formatDate } from '~/utils/function';
import RoomService from '~/client/services/RoomService';

const cnSlide = cnBind(stylesSlide);

const fetchListOrders = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await PostService.getPostList(params);
};

const fetchRooms = async ({ queryKey }: any) => {
    const params = queryKey[1];

    // const { postId, params } = queryKey[1];

    return await RoomService.getRoomList(params);
};

function Home() {
    const navigate = useNavigate();

    const handleNavige = (path: string) => {
        navigate(path);
    };

    let intervalId: any;

    useEffect(() => {
        intervalId = setInterval(() => {
            let lists = document.querySelectorAll(`.${stylesSlide.item}`);
            document.querySelector(`.${stylesSlide.slide}`)?.appendChild(lists[0]);
        }, 4000);
        return () => clearInterval(intervalId);
    }, []);

    const { data: post_data, isLoading: post_l } = useQuery({
        queryKey: ['home-post', { page: 0, limit: 4, sort_field: 'views', sort: 'desc' }],
        queryFn: fetchListOrders,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: room_data, isLoading: room_l } = useQuery({
        queryKey: ['home-rooms', { page: 0, limit: 4, sort_field: 'views', sort: 'desc' }],
        queryFn: fetchRooms,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    return (
        <>
            <Banner
                behave={{ wrapper: 'bottom', content: 'right' }}
                hasParalllax={true}
                image={images.banner}
                className={{
                    content:
                        'absolute right-0 mb-auto mr-[50px] mt-[70px] h-[390px] w-[620px] bg-[#FFF3E3] *:ml-[27px]',
                }}
            >
                {/* <div className="absolute right-0 mb-auto mr-[50px] mt-[19px] h-[402px] w-[620px] bg-[#FFF3E3] *:ml-[27px]"> */}
                <p className="py-3 pt-10 text-sm font-medium">New arrivals</p>
                <div className="!ml-0 flex h-[150px] w-full">
                    <div className="w-[384px] bg-[#D9D9D9] pl-[27px]">
                        <h1 className="text-[44px] font-medium">
                            Discover Our <br />
                            <span className="font-semibold text-primary">New Collection</span>
                        </h1>
                    </div>
                    <img src={images.bannerSm} className="ml-3 h-full w-[212px]" alt="" />
                </div>
                <p className="mb-[11.5px] mr-3 mt-3 text-justify text-xl leading-none">
                    Lorem ipsum dolor sit, amet consectetur adipisicing elit. Aspernatur laborum reprehenderit
                    repellendus facilis ratione qui Aspernatur laborum reprehenderit repellendus facilis ratione qui
                </p>
                <Button className="rounded-none px-[54px] py-[15px] font-medium shadow-[0_11px_100px_#333]" primary>
                    Buy now
                </Button>
                {/* </div> */}
            </Banner>
            {/* <section className="mx-auto max-w-max-w-content px-3 py-[50px]">
                <h3 className="mb-4 text-[28px] font-semibold">Featured Categories</h3>
                <div className="flex justify-between">
                    <div
                        onClick={() => handleNavige(config.routes.client.home)}
                        className={cn('group relative mr-[39px] h-[289px] w-[300px]')}
                    >
                        <div className="absolute z-[1] hidden h-full w-full items-center justify-center bg-black bg-opacity-25 group-hover:flex group-hover:flex-col">
                            <Button className="!px-8 text-xl font-medium" primary>
                                Bed
                            </Button>
                            <p className="mt-6 text-[17px] text-white">10 products</p>
                        </div>

                        <Image src={images.category1} className="group-hover:blur-sm" alt="" />
                    </div>
                    <div
                        onClick={() => handleNavige(config.routes.client.home)}
                        className={cn('group relative mr-[39px] h-[289px] w-[300px]')}
                    >
                        <div className="absolute z-[1] hidden h-full w-full items-center justify-center bg-black bg-opacity-25 group-hover:flex group-hover:flex-col">
                            <Button className="!px-8 text-xl font-medium" primary>
                                Bed
                            </Button>
                            <p className="mt-6 text-[17px] text-white">10 products</p>
                        </div>

                        <Image src={images.category1} className="group-hover:blur-sm" alt="" />
                    </div>
                    <div
                        onClick={() => handleNavige(config.routes.client.home)}
                        className={cn('group relative mr-[39px] h-[289px] w-[300px]')}
                    >
                        <div className="absolute z-[1] hidden h-full w-full items-center justify-center bg-black bg-opacity-25 group-hover:flex group-hover:flex-col">
                            <Button className="!px-8 text-xl font-medium" primary>
                                Bed
                            </Button>
                            <p className="mt-6 text-[17px] text-white">10 products</p>
                        </div>

                        <Image src={images.category1} className="group-hover:blur-sm" alt="" />
                    </div>
                    <div
                        onClick={() => handleNavige(config.routes.client.home)}
                        className={cn('group relative h-[289px] w-[300px]')}
                    >
                        <div className="absolute z-[1] hidden h-full w-full items-center justify-center bg-black bg-opacity-25 group-hover:flex group-hover:flex-col">
                            <Button className="!px-8 text-xl font-medium" primary>
                                Bed
                            </Button>
                            <p className="mt-6 text-[17px] text-white">10 products</p>
                        </div>

                        <Image src={images.category1} className="group-hover:blur-sm" alt="" />
                    </div>
                </div>
            </section> */}
            <section className="bg-[#f8f8f8] py-[50px]">
                <div
                    className={cn(
                        'mx-auto grid max-w-max-w-content grid-cols-1 gap-x-[41px] gap-y-[34px] px-3',
                        'sm:grid-cols-2',
                        'md:grid-cols-3',
                        'xl:grid-cols-4',
                    )}
                >
                    <div className="h-[289px] w-full pr-11">
                        <h3 className="mt-6 text-[28px] font-semibold text-primary">
                            Decorating ideas <br /> <span className="text-black">for home</span>
                        </h3>
                        <p className="mb-6 text-justify text-base">
                            Lorem ipsum dolor sit, amet consectetur adipisicing elit. Aspernaturl aborum reprehenderit
                            repellendus facilis ratione qui{' '}
                        </p>
                        <Button primary className="rounded-none shadow-[0_11px_100px_#333]">
                            Contact
                        </Button>
                    </div>
                    {room_data?.data?.map((item: any) => {
                        return (
                            <div
                                onClick={() => {
                                    navigate(`${config.routes.client.room[0]}/${item.slug}`);
                                }}
                                key={item.id}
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
                                    <Image className="size-[100px] w-auto" src={buildImageUrl(item.icon)} alt="" />
                                    <h4 className="mb-[15.7px] mt-[23.5px] text-xl font-semibold">{item.name}</h4>
                                    <p className="line-clamp-5 text-justify">{item.description}</p>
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
                        );
                    })}
                    {room_l &&
                        [1, 2, 3].map((item) => (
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
                </div>
            </section>
            <section
                style={{
                    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35)), url('${images.chair}')`,
                }}
                className="bg-cover bg-center pt-[50px]"
            >
                <div
                    className={cn(
                        'mx-auto grid h-max max-w-max-w-content grid-cols-1 gap-x-[41px] gap-y-2 px-3',
                        'sm:grid-cols-2',
                    )}
                >
                    <div
                        style={{ backgroundImage: `url('${images.chair1}')` }}
                        className="h-full w-full bg-red-50 bg-cover bg-center"
                    >
                        <div className="block h-full w-full bg-black bg-opacity-35 px-[27px] py-[33.5px] text-white xl:hidden">
                            <div
                                className={cn(
                                    'flex w-full items-center',
                                    'before:block before:h-[1px] before:w-12 before:bg-white before:content-[""]',
                                    'after:block after:h-[1px] after:flex-1 after:bg-white after:content-[""]',
                                )}
                            >
                                <p className="font- mx-1 text-sm">About us</p>
                            </div>
                            <h3 className="mb-[5px] mt-[13.5px] text-[28px] font-semibold">
                                Quality Merges with Passion
                            </h3>
                            <p className="text-[18px] leading-6">
                                We don’t just provide furniture; we create works of art for your living spaces. Founded
                                from a passion for design and a desire to deliver exceptional living experiences, we are
                                committed to offering products that are not only visually stunning but also of superior
                                quality. Each piece is meticulously crafted, reflecting the creativity and dedication of
                                our design team, with the hope of transforming every home into a place that showcases
                                your unique personality and style.
                            </p>
                        </div>
                    </div>

                    <div className="h-full w-full bg-black bg-opacity-20 px-[27px] py-[33.5px]">
                        <div
                            className={cn(
                                'flex w-full items-center',
                                'before:block before:h-[1px] before:w-12 before:bg-white before:content-[""]',
                                'after:block after:h-[1px] after:flex-1 after:bg-white after:content-[""]',
                            )}
                        >
                            <p className="font- mx-1 text-sm text-white">About us</p>
                        </div>
                        <div className="text-white">
                            <div className="hidden xl:block">
                                <h3 className="mb-[5px] mt-[13.5px] text-[28px] font-semibold">
                                    Quality Merges with Passion
                                </h3>
                                <p className="line-clamp-[7] text-[18px] leading-6">
                                    We don’t just provide furniture; we create works of art for your living spaces.
                                    Founded from a passion for design and a desire to deliver exceptional living
                                    experiences, we are committed to offering products that are not only visually
                                    stunning but also of superior quality. Each piece is meticulously crafted,
                                    reflecting the creativity and dedication of our design team, with the hope of
                                    transforming every home into a place that showcases your unique personality and
                                    style.
                                </p>
                            </div>
                            <h4 className="mb-[6px] mt-[14.5px] text-[22px] font-medium leading-6">
                                We take pride in our quality criteria:
                            </h4>
                            <ul className="ml-[14px] items-center *:my-[5px] *:flex *:leading-[19px]">
                                <li>
                                    <TickIcon />
                                    <p className="ml-1 line-clamp-[2]">
                                        High-quality products: Carefully brselected from durable and safe materials.
                                    </p>
                                </li>
                                <li>
                                    <TickIcon />
                                    <p className="ml-1 line-clamp-[2]">
                                        Elegant designs: Each piece adds style and sophistication to your space.
                                    </p>
                                </li>
                                <li>
                                    <TickIcon />
                                    <p className="ml-1 line-clamp-[2]">
                                        Expert team: Ready to listen and offer personalized advice to meet your needs.
                                    </p>
                                </li>
                                <li>
                                    <TickIcon />
                                    <p className="ml-1 line-clamp-[2]">
                                        Dedicated customer service: We always prioritize our customers' best interests.
                                    </p>
                                </li>
                                <li>
                                    <TickIcon />
                                    <p className="ml-1 line-clamp-[2]">
                                        Sustainability commitment: Supporting products sourced responsibly and
                                        environmentally
                                    </p>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-b from-[rgba(232,228,223,0)] via-[#f8f8f8] to-[#f8f8f8] py-[50px]">
                    <div
                        className={cn(
                            'mx-auto mt-[50px] flex max-w-max-w-content flex-col items-center justify-around px-3 *:mb-4',
                            'sm:flex-row',
                        )}
                    >
                        <div className="flex h-[212px] w-[340px] flex-col items-center px-[52.44px]">
                            <LeafIcon />
                            <h3 className="my-1 text-center text-2xl font-normal text-[#B87514]">Bền vững</h3>
                            <p className="text-center font-light leading-[18px]">
                                Với mong muốn xây dựng những công trình chất lượng nhất, chúng tôi luôn chọn những vật
                                liệu tốt nhất và các thiết kế luôn được cập nhật liên tục
                            </p>
                        </div>
                        <div className="flex h-[212px] w-[340px] flex-col items-center px-[52.44px]">
                            <Achievement />
                            <h3 className="my-1 text-center text-2xl font-normal text-[#B87514]">Chất Lượng Đảm Bảo</h3>
                            <p className="text-center font-light leading-[18px]">
                                Chúng tôi cam kết mang đến những sản phẩm nội thất bền đẹp, được kiểm tra nghiêm ngặt
                                trước khi đến tay khách hàng.
                            </p>
                        </div>
                        <div className="flex h-[212px] w-[340px] flex-col items-center px-[52.44px]">
                            <BookDesign />
                            <h3 className="my-1 text-center text-2xl font-normal text-[#B87514]">Thiết Kế Tinh Tế</h3>
                            <p className="text-center font-light leading-[18px]">
                                Sản phẩm nội thất hiện đại, dễ dàng hòa hợp với mọi không gian sống, từ nhỏ gọn đến rộng
                                lớn.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-[#f8f8f8] py-[50px]">
                    <div
                        className={cn(
                            'mx-auto flex max-w-max-w-content flex-col items-center justify-evenly px-3',
                            'sm:flex-row',
                        )}
                    >
                        <div className="group h-[173px] w-[338px] cursor-pointer bg-transparent perspective">
                            <div className="relative h-full w-full duration-[350ms] preserve-3d group-hover:my-rotate-y-180">
                                <div
                                    style={{
                                        backgroundImage: `linear-gradient(rgba(4, 4, 4, 0.56), rgba(4, 4, 4, 0.56)), url('${images.workers}')`,
                                    }}
                                    className="absolute flex h-full w-full flex-col items-center justify-center bg-cover bg-center py-[20px] text-white my-rotate-y-180 backface-hidden"
                                >
                                    <WorkerIcon className="" />
                                    <p className="mb-[1px] mt-[9px] text-2xl font-normal text-[#B87514]">N +</p>
                                    <p>NTKT </p>
                                </div>
                                <div className="absolute flex h-full w-full flex-col items-center justify-center border bg-[#f8f8f8] py-[20px] backface-hidden">
                                    <WorkerIcon />
                                    <p className="mb-[1px] mt-[9px] text-2xl font-normal text-[#B87514]">N +</p>
                                    <p>NTKT </p>
                                </div>
                            </div>
                        </div>
                        <div className="group h-[173px] w-[338px] cursor-pointer bg-transparent perspective">
                            <div className="relative h-full w-full duration-[350ms] preserve-3d group-hover:my-rotate-y-180">
                                <div
                                    style={{
                                        backgroundImage: `linear-gradient(rgba(4, 4, 4, 0.56), rgba(4, 4, 4, 0.56)), url('${images.workers}')`,
                                    }}
                                    className="absolute flex h-full w-full flex-col items-center justify-center bg-cover bg-center py-[20px] text-white my-rotate-y-180 backface-hidden"
                                >
                                    <WorkerIcon className="" />
                                    <p className="mb-[1px] mt-[9px] text-2xl font-normal text-[#B87514]">N +</p>
                                    <p>NTKT </p>
                                </div>
                                <div className="absolute flex h-full w-full flex-col items-center justify-center border bg-[#f8f8f8] py-[20px] backface-hidden">
                                    <WorkerIcon />
                                    <p className="mb-[1px] mt-[9px] text-2xl font-normal text-[#B87514]">N +</p>
                                    <p>NTKT </p>
                                </div>
                            </div>
                        </div>
                        <div className="group h-[173px] w-[338px] cursor-pointer bg-transparent perspective">
                            <div className="relative h-full w-full duration-[350ms] preserve-3d group-hover:my-rotate-y-180">
                                <div
                                    style={{
                                        backgroundImage: `linear-gradient(rgba(4, 4, 4, 0.56), rgba(4, 4, 4, 0.56)), url('${images.workers}')`,
                                    }}
                                    className="absolute flex h-full w-full flex-col items-center justify-center bg-cover bg-center py-[20px] text-white my-rotate-y-180 backface-hidden"
                                >
                                    <WorkerIcon className="" />
                                    <p className="mb-[1px] mt-[9px] text-2xl font-normal text-[#B87514]">N +</p>
                                    <p>NTKT </p>
                                </div>
                                <div className="absolute flex h-full w-full flex-col items-center justify-center border bg-[#f8f8f8] py-[20px] backface-hidden">
                                    <WorkerIcon />
                                    <p className="mb-[1px] mt-[9px] text-2xl font-normal text-[#B87514]">N +</p>
                                    <p>NTKT </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section
                style={{
                    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.55)), url('${images.bgSlide}')`,
                }}
                className="bg-cover bg-center py-[50px]"
            >
                <h3 className="text-center text-[28px] font-semibold text-white">Completed Project</h3>

                <div className={cnSlide('slide-container', 'mx-auto max-w-max-w-content px-3')}>
                    <button
                        className={cn(
                            'absolute left-2 top-1/2 z-[2] size-9 rounded-full bg-slate-500 bg-opacity-40 text-white text-opacity-60 hover:bg-white hover:text-black',
                            'tablet:before:absolute tablet:before:right-3/4 tablet:before:top-0 tablet:before:size-9 tablet:before:content-[""]',
                            'tablet:hover:left-2 transition-all',
                        )}
                        onClick={() => {
                            let lists = document.querySelectorAll(`.${stylesSlide.item}`);
                            document.querySelector(`.${stylesSlide.slide}`)?.appendChild(lists[0]);
                            clearInterval(intervalId);
                            intervalId = setInterval(() => {
                                let lists = document.querySelectorAll(`.${stylesSlide.item}`);
                                document.querySelector(`.${stylesSlide.slide}`)?.appendChild(lists[0]);
                            }, 4000);
                        }}
                    >
                        <ArrowPrevIcon className="m-auto" />
                    </button>
                    <div className={cnSlide('slide')}>
                        <div
                            className={cnSlide('item', 'bg-no-repeat')}
                            style={{ backgroundImage: `url(${images.slide})` }}
                        >
                            <div className={cnSlide('content')}>
                                <div className={cnSlide('title')}></div>
                                <div className={cnSlide('des')}></div>
                            </div>
                        </div>
                        <div
                            className={cnSlide('item', 'bg-no-repeat')}
                            style={{ backgroundImage: `url(${images.prj_1})` }}
                        >
                            <div className={cnSlide('content')}>
                                <div className={cnSlide('title')}></div>
                                <div className={cnSlide('des')}></div>
                            </div>
                        </div>
                        <div
                            className={cnSlide('item', 'bg-no-repeat')}
                            style={{ backgroundImage: `url(${images.prj_2})` }}
                        >
                            <div className={cnSlide('content')}>
                                <div className={cnSlide('title')}></div>
                                <div className={cnSlide('des')}></div>
                            </div>
                        </div>
                        <div
                            className={cnSlide('item', 'bg-no-repeat')}
                            style={{ backgroundImage: `url(${images.prj_3})` }}
                        >
                            <div className={cnSlide('content')}>
                                <div className={cnSlide('title')}></div>
                                <div className={cnSlide('des')}></div>
                            </div>
                        </div>
                        <div
                            className={cnSlide('item', 'bg-no-repeat')}
                            style={{ backgroundImage: `url(${images.prj_4})` }}
                        >
                            <div className={cnSlide('content')}>
                                <div className={cnSlide('title')}></div>
                                <div className={cnSlide('des')}></div>
                            </div>
                        </div>
                        <div
                            className={cnSlide('item', 'bg-no-repeat')}
                            style={{ backgroundImage: `url(${images.prj_5})` }}
                        >
                            <div className={cnSlide('content')}>
                                <div className={cnSlide('title')}></div>
                                <div className={cnSlide('des')}></div>
                            </div>
                        </div>
                        <div
                            className={cnSlide('item', 'bg-no-repeat')}
                            style={{ backgroundImage: `url(${images.prj_6})` }}
                        >
                            <div className={cnSlide('content')}>
                                <div className={cnSlide('title')}></div>
                                <div className={cnSlide('des')}></div>
                            </div>
                        </div>
                    </div>
                    <button
                        className={cn(
                            'absolute right-2 top-1/2 z-[2] size-9 rounded-full bg-slate-500 bg-opacity-40 text-white text-opacity-60 hover:bg-white hover:text-black',
                            'tablet:before:absolute tablet:before:left-3/4 tablet:before:top-0 tablet:before:size-9 tablet:before:content-[""]',
                            'tablet:hover:right-2 transition-all',
                        )}
                        onClick={() => {
                            let lists = document.querySelectorAll(`.${stylesSlide.item}`);
                            document.querySelector(`.${stylesSlide.slide}`)?.prepend(lists[lists.length - 1]);
                            clearInterval(intervalId);
                            intervalId = setInterval(() => {
                                let lists = document.querySelectorAll(`.${stylesSlide.item}`);
                                document.querySelector(`.${stylesSlide.slide}`)?.appendChild(lists[0]);
                            }, 4000);
                        }}
                    >
                        <ArrowNextIcon className="m-auto" />
                    </button>
                </div>
            </section>
            <section className="bg-[#f8f8f8] pb-[50px] pt-[50px]">
                <h3 className="mb-6 text-center text-[28px] font-semibold">Blog</h3>
                <div
                    className={cn(
                        'mx-auto grid max-w-max-w-content grid-cols-1 gap-[14px] px-3',
                        'm-540:grid-cols-2',
                        'md:grid-cols-4',
                    )}
                >
                    {post_data?.data?.map((item: any) => {
                        return (
                            <PostCardTop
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
                                        slug: item.user.id,
                                        name: item.user.name,
                                    },
                                    date: formatDate(item.updated_at),
                                }}
                                to={item.slug}
                            />
                        );
                    })}

                    {post_l && [1, 2, 3, 4].map((item) => <PostCardTop.Loading key={item} />)}
                </div>
            </section>
            <section className={cn('mx-auto grid max-w-max-w-content grid-cols-1 px-3 py-[50px]', 'lg:grid-cols-2')}>
                <div className="flex w-full flex-col justify-center">
                    <h3 className="text-[28px] font-semibold">Đánh giá từ khách hàng</h3>
                    <p>những lời đánh giá chân thật từ những khách hàng đáng tin cậy</p>
                </div>
                <div className="flex h-[159px] w-full overflow-hidden px-[18px] py-[15px]">
                    <div className="h-[129px] w-[146px] shrink-0 overflow-hidden">
                        <Image className="transition-all duration-1000 hover:scale-110" src={images.fb} />
                    </div>
                    <div className="ml-[13px] flex-1">
                        <h1 className="text-2xl font-semibold">NTKT</h1>
                        <span className="rotate-[15deg]">
                            <QuotationMarks className="h-[13px] w-5" />
                        </span>
                        <p className="line-clamp-4 px-[32px] text-justify leading-[1]">
                            Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quos saepe itaque, assumenda optio
                            earum quo quam cumque ducimus recusandae qui esse labore sunt minus nostrum rerum in
                            architecto! Veniam, omnis?
                        </p>
                        <span className="float-end">
                            <QuotationMarks className="h-[13px] w-5 rotate-[195deg]" />
                        </span>
                    </div>
                </div>
                <div className="flex h-[159px] w-full overflow-hidden px-[18px] py-[15px]">
                    <div className="h-[129px] w-[146px] shrink-0 overflow-hidden">
                        <Image className="transition-all duration-1000 hover:scale-110" src={images.review_1} />
                    </div>
                    <div className="ml-[13px] flex-1">
                        <h1 className="text-2xl font-semibold">NTKT</h1>
                        <span className="rotate-[15deg]">
                            <QuotationMarks className="h-[13px] w-5" />
                        </span>
                        <p className="line-clamp-4 px-[32px] text-justify leading-[1]">
                            Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quos saepe itaque, assumenda optio
                            earum quo quam cumque ducimus recusandae qui esse labore sunt minus nostrum rerum in
                            architecto! Veniam, omnis?
                        </p>
                        <span className="float-end">
                            <QuotationMarks className="h-[13px] w-5 rotate-[195deg]" />
                        </span>
                    </div>
                </div>
                <div className="flex h-[159px] w-full overflow-hidden px-[18px] py-[15px]">
                    <div className="h-[129px] w-[146px] shrink-0 overflow-hidden">
                        <Image className="transition-all duration-1000 hover:scale-110" src={images.review_2} />
                    </div>
                    <div className="ml-[13px] flex-1">
                        <h1 className="text-2xl font-semibold">NTKT</h1>
                        <span className="rotate-[15deg]">
                            <QuotationMarks className="h-[13px] w-5" />
                        </span>
                        <p className="line-clamp-4 px-[32px] text-justify leading-[1]">
                            Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quos saepe itaque, assumenda optio
                            earum quo quam cumque ducimus recusandae qui esse labore sunt minus nostrum rerum in
                            architecto! Veniam, omnis?
                        </p>
                        <span className="float-end">
                            <QuotationMarks className="h-[13px] w-5 rotate-[195deg]" />
                        </span>
                    </div>
                </div>
            </section>
        </>
    );
}

export default memo(Home);
