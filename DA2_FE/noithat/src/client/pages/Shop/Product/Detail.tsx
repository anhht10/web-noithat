import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { images } from '~/assets/images';
import Banner from '~/client/components/Banner/Banner';
import Slider from '~/client/components/Slider/Slider';
import ProductService from '~/client/services/ProductService';
import Button from '~/components/Button/Button';
import { StarIcon, TruckIcon } from '~/components/Icons';
import { cn } from '~/utils/cn';
import DetailSpect from './DetailSpect';
import ProductCard, { Data } from '~/components/Card/Prod/ProductCard';
import { buildImageUrl, formatCurrency, formatDate } from '~/utils/function';
import config from '~/config';
import { RootState } from '~/redux/store';
import { useAppDispatch, useAppSelector } from '~/redux/hooks';
import { updateCart } from '~/redux/slides/cartSlide';
import { CartData } from '../../CartPage/Cart';
import useDebounce from '~/hooks/useDebounce';
import ReviewService from '~/client/services/ReviewService';
import Comment from '~/components/Comment/Comment';
import ArrowStart from '~/components/Icons/ArrowStart';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import echo from '~/echo';

const fetchPeoductDetail = async ({ queryKey }: any) => {
    const params = queryKey[1];
    return await ProductService.getProduct(params.slug);
};

const fetchListReview = async ({ queryKey }: any) => {
    const { id, params } = queryKey[1];
    return await ReviewService.getReviewList(id, params);
};

const fetchListProducts = async ({ queryKey }: any) => {
    const params = queryKey[1];

    const reqparams: {
        category_id?: string;
        price?: string | number;
        discount?: string | number;
        rg_price?: string;
        rg_discount?: string;
        diff_id?: string | number;
    } = {};

    reqparams.diff_id = params.diff_id;

    if (params.category_id) {
        reqparams.category_id = params.category_id;
    }

    if (params.price) {
        const price = params.price;
        reqparams.rg_price = `${price - (2 * price) / 3}|${price * 1 + (2 * price) / 3}`;
    }

    return await ProductService.getProductList({ limit: 6, ...reqparams });
};

function Detail() {
    const user = useAppSelector((state: RootState) => state.user);
    const dispatch = useAppDispatch();
    const { slug } = useParams();

    const [amount, setAmount] = useState(1);
    const [content, setContent] = useState(1);
    const [point, setPoint] = useState(0);
    const [reviewPage, setReviewPage] = useState(1);

    const reviewPageDebounce = useDebounce(reviewPage, 150);

    const { data: d_product, isLoading: l_product } = useQuery({
        queryKey: ['product-detail', { slug }],
        queryFn: fetchPeoductDetail,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: d_product_s, isLoading: l_product_s } = useQuery({
        queryKey: [
            'list-products',
            {
                category_id: d_product?.data?.category_id,
                price: d_product?.data?.price,
                discount: d_product?.data?.discount,
                diff_id: d_product?.data?.id,
            },
        ],
        queryFn: fetchListProducts,
        refetchOnWindowFocus: false,
        enabled: !!d_product?.success,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const { data: d_review, isLoading: r_loading } = useQuery({
        queryKey: ['list_review', { id: d_product?.data?.id, params: { page: reviewPageDebounce, limit: 5 } }],
        queryFn: fetchListReview,
        refetchOnWindowFocus: false,
        enabled: !!d_product?.success && content === 3,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const [colorSelected, setColorSelected] = useState(-1);

    useEffect(() => {
        if (d_product?.success) {
            const data = d_product.data;
            const p = [1, 2, 3, 4, 5].reduce((acc, n) => {
                const point = d_product?.data?.ratings_count?.[n];

                return acc + point;
            }, 0);
            setPoint(p);

            setColorSelected(
                !!data?.product_colors && data?.product_colors.length > 0 ? data?.product_colors?.[0].color_id : -1,
            );

            let his: Data[] = JSON.parse(sessionStorage.getItem('history_prod')!) || [];

            if (!his.some((p: Data) => p.id == data.id)) {
                his.unshift({
                    id: data.id,
                    title: data.name,
                    price: data.price,
                    discount: data.discount,
                    sold: '100',
                    colors: !!data?.product_colors ? data?.product_colors.map((ii: any) => ii.colors) : [],
                    image: data.product_colors?.[0]?.images?.[0],
                    slug: data.slug,
                });
            }

            if (his.length > 6) {
                his.pop();
            }

            sessionStorage.setItem('history_prod', JSON.stringify(his));
        }
    }, [l_product]);

    function generateId() {
        return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }

    const handleAddToCart = () => {
        if (user.id) {
            if (d_product?.success) {
                let carts: CartData[] = JSON.parse(localStorage.getItem(`cart-items[${user.id}]`)!) || [];

                const data = d_product.data;
                const c = d_product?.data?.product_colors;
                const picked = d_product?.data?.product_colors.find((e: any) => e.color_id == colorSelected).colors;

                console.log(picked);

                const total = data.price * amount;
                const dis = !!data.discount ? data.discount : 0;

                const prod: CartData = {
                    prod_id: data.id,
                    title: data.name,
                    price: data.price,
                    amount,
                    discount: dis,
                    total_price: total - (total * dis) / 100,
                    color: picked,
                    shortdes: data.short_des ?? 'Đang cập nhật',
                    image: data.product_colors?.[0]?.images?.[0],
                    slug: data.slug,
                    date: formatDate(new Date().toLocaleDateString()),
                    id: generateId(),
                };

                const existedIndex = carts.findIndex(
                    (item) => item.prod_id === prod.prod_id && item.color?.id === picked.id,
                );

                if (existedIndex !== -1) {
                    carts[existedIndex].amount += amount;
                    carts[existedIndex].price = data.price;
                    carts[existedIndex].discount = data.discount;

                    const totalAmount = data.price * carts[existedIndex].amount;
                    carts[existedIndex].total_price =
                        totalAmount - (totalAmount * carts[existedIndex]?.discount!) / 100;
                    dispatch(updateCart({ user_id: user.id, quantity: carts.length, cg: carts[existedIndex].amount }));
                } else {
                    carts.unshift(prod);
                    dispatch(updateCart({ user_id: user.id, quantity: carts.length }));
                }

                localStorage.setItem(`cart-items[${user.id}]`, JSON.stringify(carts));
            }
        }
    };

    const renderComments = (comments: any, i = 0) => {
        return comments?.map((comment: any) => (
            <Comment
                count={comment?.all_replies?.length}
                className={{ image: comment?.parent_id && 'size-[28px]' }}
                key={comment.id}
                data={{
                    rating: i === 0 ? comment.rating : null,
                    content: comment.content,
                    time: comment.created_at,
                    user: {
                        name: comment.user?.name,
                        avatar: buildImageUrl(comment.user?.avatar),
                        id: comment.user?.id,
                    },
                    isAdmin: comment.user.isAdmin === 1,
                    images: !!comment.images ? comment.images.map((img: any) => ({ src: buildImageUrl(img) })) : [],
                }}
            >
                {renderComments(comment.all_replies, 1)}
            </Comment>
        ));
    };

    const queryClient = useQueryClient();

    useEffect(() => {
        if (d_product?.success) {
            echo.channel(`client.review.prd.${d_product.data.id}.add.client`).listen(
                'Client\\Rev\\AddRevEvent',
                (e: any) => {
                    queryClient.invalidateQueries({ queryKey: ['list_review'] });
                },
            );

            return () => {
                echo.leaveChannel(`client.review.prd.${d_product.data.id}.add.client`);
            };
        }
    }, [l_product]);

    useEffect(() => {
        if (d_review?.success) {
            console.log(d_product?.data);
        }
    }, [r_loading]);

    const renderStars = (rating: any, className: string = '') => {
        const fullStars = Math.floor(rating || 0);
        const decimalPart = rating! - fullStars;
        const emptyStars = 5 - fullStars - (decimalPart > 0 ? 1 : 0);
        const stars = [];
        for (let i = 0; i < fullStars; i++) {
            stars.push(<StarIcon key={`full-${i}`} className={cn('size-[15px] text-[#BD7E23]', className)} />);
        }
        console.log(className);
        if (decimalPart) {
            const percentage = decimalPart * 100;
            stars.push(
                <div key="half" className="relative size-[15px]">
                    <StarIcon className={cn('size-[15px] text-[#BD7E23]', className)} />
                    <StarIcon
                        className={cn('absolute inset-0 size-[15px] text-[#D1D1D1]', className)}
                        style={{ clipPath: `inset(0 0 0 ${percentage}%)` }}
                    />
                </div>,
            );
        }
        // <StarIcon className="mr-[5px] h-[25px] w-[19px] text-[#BD7E23]" />
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<StarIcon key={`empty-${i}`} className={cn('size-[15px] text-[#D1D1D1]', className)} />);
        }
        return stars;
    };

    console.log(d_product);

    return (
        <>
            <Banner
                behave={{ wrapper: 'bottom', content: 'right' }}
                hasParalllax={true}
                image={images.bannerShop}
                className={{ wrapper: 'h-[450px]' }}
            >
                {/* <button
                    onClick={() => {
                        let carts: CartData[] = JSON.parse(localStorage.getItem(`cart-items[${user.id}]`)!) || [];
                        console.log(carts);
                    }}
                    className="relative z-50 text-red-300"
                >
                    click
                </button> */}
            </Banner>
            <section className="mb-[13px] mt-6 h-10 w-full bg-[#f9f9f9]">
                <div className="mx-auto flex h-full max-w-max-w-content items-center px-3">
                    <p className="font-light">
                        <Link
                            to={config.routes.client.home}
                            className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            Home
                        </Link>
                        {' / '}
                        <Link
                            to={config.routes.client.shop}
                            className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            shop
                        </Link>
                        <span className="font-normal text-[#f1a12d]"> / {d_product?.data.name}</span>
                    </p>
                </div>
            </section>
            <section className="mx-auto flex max-w-max-w-content px-3 pb-[50px] pt-4">
                <div className={cn('grid w-full grid-cols-1 gap-6', 'lg:grid-cols-2')}>
                    <div className={cn('h-[494px] w-full overflow-hidden', 'lg:overflow-visible')}>
                        <Slider
                            colorSelected={colorSelected}
                            images={(!!d_product?.data ? d_product?.data.product_colors : [])?.reduce(
                                (acc: any[], item: any, index: any) => {
                                    item.images.forEach((image: any) => {
                                        acc.push({
                                            id: acc.length + 1,
                                            color: item.color_id,
                                            url: buildImageUrl(image),
                                        });
                                    });
                                    return acc;
                                },
                                [],
                            )}
                        />
                    </div>
                    <div>
                        <h1 className="text-[26px] font-medium">{d_product?.data.name}</h1>
                        <p className="my-2 text-base font-light">
                            Status: {d_product?.data.status === 1 ? 'available' : 'diavailable'}
                        </p>

                        <div className="flex">
                            <p className="mb-2 mr-1">{d_product?.data?.rating}</p>
                            {renderStars(d_product?.data?.rating)}
                            <span className="text-opacity-75">({point})</span> | Đã bán: 100
                        </div>
                        <p className="my-2">
                            <span className="mr-6 text-[25px] font-medium text-[#BD7E23]">
                                {formatCurrency(
                                    d_product?.data.price - (d_product?.data.price * d_product?.data.discount) / 100,
                                )}
                            </span>
                            {d_product?.data.discount && (
                                <del className="text-[25px] font-medium text-[#747474]">
                                    {formatCurrency(d_product?.data.price)}
                                </del>
                            )}
                        </p>
                        <div className="mt-2">
                            <h5 className="text-[17px] font-[340]">Description</h5>
                            <p className="line-clamp-3 text-lg leading-[1.3]">
                                {' '}
                                {!!d_product?.data.short_des ? d_product?.data.short_des : 'Đang cập nhật...'}
                            </p>
                        </div>
                        <div className="mb-4 mt-3 flex items-center">
                            {d_product?.data?.product_colors && d_product?.data?.product_colors.length > 0 && (
                                <>
                                    <h4 className="w-[74px]">Colors:</h4>
                                    {d_product?.data?.product_colors.map((item: any, index: any) => {
                                        return (
                                            <button
                                                onClick={() => {
                                                    // setColorS()
                                                    setColorSelected(item.color_id);
                                                }}
                                                key={item.id}
                                                style={{
                                                    borderColor:
                                                        item.color_id === colorSelected ? '#9c9c9c' : item.colors.hex,
                                                    background: item.colors.hex,
                                                }}
                                                className="relative mx-[6px] size-6 rounded-full border-[3px] border-[#C5BFB3] bg-[#C5BFB3] bg-opacity-75 before:absolute before:bottom-[-3px] before:left-[-2px] before:right-[-3px] before:top-[-2px] before:rounded-full before:border before:content-['']"
                                            ></button>
                                        );
                                    })}
                                </>
                            )}
                        </div>
                        <div className="mb-5 flex items-center">
                            <h4 className="w-[74px]">Amount:</h4>
                            <Button
                                disabled={amount <= 1}
                                onClick={() => {
                                    setAmount(amount - 1);
                                }}
                                className="mx-1 h-[33px] w-10 rounded-none border border-[#E2E7F1] bg-white p-0 text-[30px] font-light text-black hover:bg-gray-100"
                            >
                                -
                            </Button>
                            <input
                                value={amount}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    const numeric = Number(value);

                                    if (!isNaN(numeric) && numeric >= 1 && value.length <= 3) {
                                        setAmount(numeric);
                                    } else if (value === '') {
                                        setAmount(1);
                                    }
                                }}
                                type="text"
                                className="mx-1 h-[33px] w-10 rounded-none border border-[#E2E7F1] bg-white p-0 text-center text-xl font-light text-black outline-none hover:bg-gray-100"
                            />
                            <Button
                                disabled={amount >= 999}
                                onClick={() => {
                                    setAmount(amount + 1);
                                }}
                                className="mx-1 h-[33px] w-10 rounded-none border border-[#E2E7F1] bg-white p-0 text-[30px] font-light text-black hover:bg-gray-100"
                            >
                                +
                            </Button>
                        </div>
                        <div className="my-3 flex">
                            <Button onClick={() => handleAddToCart()} primary className="mr-4 px-5 py-3">
                                Add to cart
                            </Button>
                            <Button primary className="mr-4 px-5 py-3">
                                Buy now
                            </Button>
                        </div>
                        <div className="mt-6 h-[0.5px] w-full bg-black/55"></div>
                        <div className="mt-4 grid grid-cols-2 gap-y-3">
                            <div className="flex items-center">
                                <TruckIcon className="size-8 text-[#BD7E23]" />
                                <p className="ml-3 pt-1">Miễn phí vận chuyển</p>
                            </div>
                            <div className="flex items-center">
                                <TruckIcon className="size-8 text-[#BD7E23]" />
                                <p className="ml-3 pt-1">Miễn phí vận chuyển</p>
                            </div>
                            <div className="flex items-center">
                                <TruckIcon className="size-8 text-[#BD7E23]" />
                                <p className="ml-3 pt-1">Miễn phí vận chuyển</p>
                            </div>
                            <div className="flex items-center">
                                <TruckIcon className="size-8 text-[#BD7E23]" />
                                <p className="ml-3 pt-1">Miễn phí vận chuyển</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section className="mx-auto max-w-max-w-content px-3">
                <h1 className="text-lg font-[400]">Khách hàng đánh giá</h1>
                <div className="mt-3 w-[320px] border-r pb-4">
                    <div className="flex">
                        <p className="mr-[16px] text-[30px] font-medium">5.0</p>
                        {/* <StarIcon className="mr-[5px] h-[25px] w-[19px] text-[#BD7E23]" />
                        <StarIcon className="mr-[5px] h-[25px] w-[19px] text-[#BD7E23]" />
                        <StarIcon className="mr-[5px] h-[25px] w-[19px] text-[#BD7E23]" />
                        <StarIcon className="mr-[5px] h-[25px] w-[19px] text-[#BD7E23]" />
                        <StarIcon className="mr-[5px] h-[25px] w-[19px] text-[#BD7E23]" /> */}
                        {renderStars(d_product?.data?.rating, 'mr-[5px] h-[25px] w-[19px]')}
                    </div>
                    <p className="mb-2 mt-[3px] font-[350] text-[#3d3d3d]">({point})</p>
                    {d_product?.success &&
                        [1, 2, 3, 4, 5].map((item) => {
                            const p = d_product?.data?.ratings_count?.[item];
                            return (
                                <div key={item} className="flex items-center">
                                    {[1, 2, 3, 4, 5].map((it) => (
                                        <StarIcon
                                            key={`${item}-${it}`}
                                            className={cn(
                                                'mr-[2px] mt-[9px] h-[12.4px] w-[14.4px]',
                                                item >= it ? 'text-[#BD7E23]' : 'text-[#e5e7eb]',
                                            )}
                                        />
                                    ))}
                                    <div
                                        className={cn(
                                            'relative ml-3 mr-3 mt-[9px] h-[6px] w-[160px] rounded-full bg-[#bebebe85]',
                                        )}
                                    >
                                        <span
                                            style={{ width: (p / point) * 100 + '%' }}
                                            className="absolute h-[6px] rounded-full bg-blue-500"
                                        ></span>
                                    </div>
                                    <p className="mt-[9px] text-[12px] font-[350] text-[#3d3d3d]">({p})</p>
                                </div>
                            );
                        })}

                    {/* <div className="flex items-center">
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <div
                            className={cn('relative ml-3 mr-3 mt-[9px] h-[6px] w-[160px] rounded-full bg-[#bebebe85]')}
                        >
                            <span
                                style={{ width: (1 / 7) * 100 }}
                                className="absolute h-[6px] rounded-full bg-blue-500"
                            ></span>
                        </div>
                        <p className="mt-[9px] text-[12px] font-[350] text-[#3d3d3d]">(1)</p>
                    </div>
                    <div className="flex items-center">
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <div
                            className={cn('relative ml-3 mr-3 mt-[9px] h-[6px] w-[160px] rounded-full bg-[#bebebe85]')}
                        >
                            <span
                                style={{ width: (0 / 7) * 100 }}
                                className="absolute h-[6px] rounded-full bg-blue-500"
                            ></span>
                        </div>
                        <p className="mt-[9px] text-[12px] font-[350] text-[#3d3d3d]">(0)</p>
                    </div>
                    <div className="flex items-center">
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <div
                            className={cn('relative ml-3 mr-3 mt-[9px] h-[6px] w-[160px] rounded-full bg-[#bebebe85]')}
                        >
                            <span
                                style={{ width: (2 / 7) * 100 }}
                                className="absolute h-[6px] rounded-full bg-blue-500"
                            ></span>
                        </div>
                        <p className="mt-[9px] text-[12px] font-[350] text-[#3d3d3d]">(2)</p>
                    </div>
                    <div className="flex items-center">
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#BD7E23]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <StarIcon className="mr-[2px] mt-[9px] h-[12.4px] w-[14.4px] text-[#e5e7eb]" />
                        <div
                            className={cn('relative ml-3 mr-3 mt-[9px] h-[6px] w-[160px] rounded-full bg-[#bebebe85]')}
                        >
                            <span
                                style={{ width: (1 / 7) * 100 }}
                                className="absolute h-[6px] rounded-full bg-blue-500"
                            ></span>
                        </div>
                        <p className="mt-[9px] text-[12px] font-[350] text-[#3d3d3d]">(1)</p>
                    </div> */}
                </div>
            </section>
            <section className="mx-auto mt-8 flex min-h-[350px] max-w-max-w-content flex-col px-3">
                <div className={cn('relative text-center', '*:w-full', 'm-540:*:w-auto')}>
                    {/* <div className="absolute top-1/2 z-[1] h-[1px] w-full -translate-y-1/2 bg-black"></div> */}

                    <button
                        onClick={() => {
                            setContent(1);
                        }}
                        className={cn('min-w-[221px] bg-[#212121] py-3 text-[16px] font-normal text-white', {
                            '!bg-[#ECBC76]': content === 1,
                        })}
                    >
                        Mô ta sản phẩm
                    </button>
                    <button
                        onClick={() => {
                            setContent(2);
                        }}
                        className={cn('min-w-[221px] bg-[#212121] py-3 text-[16px] font-normal text-white', {
                            '!bg-[#ECBC76]': content === 2,
                        })}
                    >
                        Thông số kỹ thuật
                    </button>
                    <button
                        onClick={() => {
                            setContent(3);
                        }}
                        className={cn('min-w-[221px] bg-[#212121] py-3 text-[16px] font-normal text-white', {
                            '!bg-[#ECBC76]': content === 3,
                        })}
                    >
                        Đánh giá từ khách hàng
                    </button>
                </div>

                <div
                    className={cn('hidden overflow-hidden px-[14px] py-5', 'ck ck-editor', {
                        block: content === 1,
                    })}
                >
                    {d_product?.data.description ? (
                        <div className="ck-content" dangerouslySetInnerHTML={{ __html: d_product?.data.description }} />
                    ) : (
                        <p>Currently, there is no description available for the product</p>
                    )}
                </div>
                <div className={cn('hidden px-[14px] py-5', { block: content === 2 })}>
                    <DetailSpect
                        data={d_product?.data?.specifications.map((item: any) => {
                            const { name, value, unit } = item;

                            return !!unit ? { name, value: value + ' ' + unit } : { name, value };
                        })}
                    />
                </div>
                <div className={cn('hidden h-full flex-col py-5', { block: content === 3 })}>
                    <div className="h-full max-w-[850px]">
                        {renderComments(d_review?.data, 0)} {r_loading && <Comment.Loading />}
                    </div>
                </div>
                {d_review?.success && content === 3 && (
                    <div className="flex h-11 max-w-[850px] items-center justify-center bg-white">
                        <p className="w-[85px]">
                            <span>{d_review?.meta.current_page}</span> - <span>{d_review?.meta.to}</span>
                            <i> / </i>
                            <span>{d_review?.meta.total}</span>
                        </p>
                        <Button
                            onClick={() => {
                                if (reviewPageDebounce > 1) {
                                    setReviewPage(1);
                                }
                            }}
                            disabled={reviewPageDebounce <= 1}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowStart className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (reviewPageDebounce > 1) {
                                    setReviewPage((pre) => pre - 1);
                                }
                            }}
                            disabled={reviewPageDebounce <= 1}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowLeft className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (reviewPageDebounce < d_review?.meta.last_page) {
                                    setReviewPage((pre) => pre + 1);
                                }
                            }}
                            disabled={reviewPageDebounce >= d_review?.meta.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowRight className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (reviewPageDebounce < d_review?.meta.last_page) {
                                    setReviewPage(d_review?.meta.last_page);
                                }
                            }}
                            disabled={reviewPageDebounce >= d_review?.meta.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowEnd className="h-3" />
                        </Button>
                    </div>
                )}
                <hr className="mt-auto" />
            </section>
            {d_product_s?.data.length > 0 && (
                <section className="mx-auto my-8 max-w-max-w-content px-3">
                    <h3 className="text-lg font-[400]">Similar products</h3>
                    <div
                        className={cn(
                            'grid grid-cols-1 gap-[18.6px]',
                            'm-450:grid-cols-2',
                            'sm:grid-cols-3',
                            'md:grid-cols-4',
                            'xl:grid-cols-6',
                        )}
                    >
                        {d_product_s.data.map((prd: any) => {
                            return (
                                <ProductCard
                                    to={prd.slug}
                                    key={prd.id}
                                    data={{
                                        id: prd.id,
                                        title: prd.title,
                                        price: prd.price,
                                        discount: prd.discount,
                                        sold: '100',
                                        colors: !!prd?.product_colors
                                            ? prd?.product_colors.map((ii: any) => ii.colors)
                                            : [],
                                        image: buildImageUrl(prd.product_colors?.[0]?.images?.[0]),
                                    }}
                                />
                            );
                        })}
                    </div>
                </section>
            )}
            {!!sessionStorage.getItem('history_prod') && (
                <section className="mx-auto my-8 max-w-max-w-content px-3">
                    <h3 className="text-lg font-[400]">Recently watched</h3>
                    <div
                        className={cn(
                            'grid grid-cols-1 gap-[18.6px]',
                            'm-450:grid-cols-2',
                            'sm:grid-cols-3',
                            'md:grid-cols-4',
                            'xl:grid-cols-6',
                        )}
                    >
                        {JSON.parse(sessionStorage.getItem('history_prod')!).map((prd: any) => {
                            return (
                                <ProductCard
                                    to={prd.slug}
                                    key={prd.id}
                                    data={{
                                        id: prd.id,
                                        title: prd.title,
                                        price: prd.price,
                                        discount: prd.discount,
                                        sold: '100',
                                        colors: !!prd?.colors ? prd?.colors : [],
                                        image: buildImageUrl(prd.image),
                                    }}
                                />
                            );
                        })}
                    </div>
                </section>
            )}
        </>
    );
}

export default Detail;
