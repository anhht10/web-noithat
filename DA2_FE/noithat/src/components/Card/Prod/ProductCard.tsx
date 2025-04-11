import { images } from '~/assets/images';
import Image from '../../Image';
import { CartIcon, HeartIcon, SearchIcon, StarIcon } from '../../Icons';
import { cn } from '~/utils/cn';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import config from '~/config';
import { formatNumber } from '~/utils/function';

import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export interface Data {
    id?: number;
    title: string;
    price: any;
    discount?: any;
    sold?: number | string;
    colors?: { id: number; hex: string; default?: boolean }[];
    rating?: number;
    image?: string;
    slug?: string;
}

interface Props {
    className?: string;
    to?: string;
    data: Data;
}

function ProductCard({ className, data, to }: Props) {
    const [selected, setSelected] = useState(!!data?.colors ? data.colors[0]?.id : -1);
    const navigate = useNavigate();

    useEffect(() => {
        if (!!data?.colors) {
            const colors = data.colors;
            const findDefault = colors.find((c) => !!c.default);

            if (!!findDefault) {
                if (findDefault.id !== selected) {
                    setSelected(findDefault.id);
                }
            }
        }
    }, [data?.colors]);

    const rating = typeof data?.rating === 'string' ? parseFloat(data.rating) : data?.rating;

    const fullStars = Math.floor(rating || 0);
    const decimalPart = rating! - fullStars;
    const emptyStars = 5 - fullStars - (decimalPart > 0 ? 1 : 0);
    const renderStars = () => {
        const stars = [];
        for (let i = 0; i < fullStars; i++) {
            stars.push(<StarIcon key={`full-${i}`} className="size-[15px] text-[#BD7E23]" />);
        }
        if (decimalPart) {
            const percentage = decimalPart * 100;
            stars.push(
                <div key="half" className="relative size-[15px]">
                    <StarIcon className="size-[15px] text-[#BD7E23]" />
                    <StarIcon
                        className="absolute inset-0 size-[15px] text-[#D1D1D1]"
                        style={{ clipPath: `inset(0 0 0 ${percentage}%)` }}
                    />
                </div>,
            );
        }
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<StarIcon key={`empty-${i}`} className="size-[15px] text-[#D1D1D1]" />);
        }
        return stars;
    };

    useEffect(() => {
        if (data?.colors?.[0]?.id && selected == -1) {
            setSelected(data.colors[0].id);
        }
    }, [data?.colors]);

    const handleAction_1 = (e: any) => {
        e.stopPropagation();
    };

    const handleAction_2 = (e: any) => {
        e.stopPropagation();
    };

    const handleAction_3 = (e: any) => {
        e.stopPropagation();
    };

    return (
        <div
            className={cn('group relative rounded-[6px] border border-[#E2E7F1]', className)}
            onClick={() => {
                if (to) {
                    navigate(config.routes.client.product_detail[0] + to);
                }
            }}
        >
            <div className="group-hover: relative aspect-square w-full">
                <Image src={data?.image} className="rounded-[6px]" />
                <div className="absolute top-0 h-full w-full rounded-lg transition-colors group-hover:bg-black group-hover:bg-opacity-35"></div>
            </div>
            <div className="p-3">
                <div className="mb-[6px] flex *:mr-[6px]">
                    {data?.colors?.map((color) => {
                        return (
                            <button
                                key={color.id}
                                style={{
                                    borderColor: color.id === selected ? '#b7b7b796' : color.hex,
                                    background: color.hex,
                                }}
                                className="box-content size-[10px] rounded-full border-[2.4px] bg-opacity-75"
                            ></button>
                        );
                    })}
                </div>
                <h2 className="line-clamp-2 text-[15px] font-medium leading-[1] transition-all hover:text-primary">
                    {data?.title}
                </h2>
                <p className="mb-[5px] mt-[9px] text-[14px] leading-[1] text-[#BD7E23]">
                    {formatNumber(data?.price - (data?.price * data?.discount) / 100)}{' '}
                    <span className="text-[#747474] line-through"> {formatNumber(data?.price)}</span>
                </p>
                <div className="flex justify-between">
                    <div className="flex text-sm *:mr-[3px]">
                        {renderStars()}

                        <span className="ml-[1px]">{data?.rating}</span>
                    </div>
                    <p className="text-sm">Đã bán: {data?.sold}</p>
                </div>
                <div className="absolute right-3 top-[14px] hidden group-hover:block">
                    <div
                        onClick={handleAction_1}
                        className="group/item flex h-[25px] w-[27px] items-center justify-center rounded-[3px] bg-white transition-colors hover:bg-primary"
                    >
                        <HeartIcon className="h-[16px] w-[17px] transition-colors group-hover/item:text-white" />
                    </div>
                    <div
                        onClick={handleAction_2}
                        className="group/item my-[6px] flex h-[25px] w-[27px] items-center justify-center rounded-[3px] bg-white transition-colors hover:bg-primary"
                    >
                        <CartIcon className="h-[16px] w-[17px] transition-colors group-hover/item:text-white" />
                    </div>
                    <div
                        onClick={handleAction_3}
                        className="group/item flex h-[25px] w-[27px] items-center justify-center rounded-[3px] bg-white transition-colors hover:bg-primary"
                    >
                        <SearchIcon className="h-[16px] w-[17px] transition-colors group-hover/item:text-white" />
                    </div>
                </div>
            </div>
        </div>
    );
}

const Loading = ({ className = '' }) => (
    <div className={cn('group relative rounded-[6px] border border-[#E2E7F1]', className)}>
        <div className="group-hover: relative aspect-square w-full">
            <Skeleton className="size-full rounded-[6px]" />
            <div className="absolute top-0 h-full w-full rounded-lg transition-colors group-hover:bg-black group-hover:bg-opacity-35"></div>
        </div>
        <div className="p-3">
            <div className="mb-[6px] flex *:mr-[6px]">
                {[1, 2, 3].map((color) => {
                    return (
                        <Skeleton
                            key={color}
                            className="box-content size-[10px] rounded-full border-[2.4px] bg-opacity-75"
                        />
                    );
                })}
            </div>
            <Skeleton width={'100%'} height={15} />

            <div className="mb-[5px] mt-[9px] text-[14px] leading-[1] text-[#BD7E23]">
                <Skeleton width={63} height={14} />
            </div>
            <div className="flex justify-between">
                <Skeleton width={120} height={'100%'} />
                <Skeleton width={50} height={'100%'} />
            </div>
            <div className="absolute right-3 top-[14px] hidden group-hover:block">
                <div className="group/item flex h-[25px] w-[27px] items-center justify-center rounded-[3px] bg-white transition-colors hover:bg-primary">
                    <HeartIcon className="h-[16px] w-[17px] transition-colors group-hover/item:text-white" />
                </div>
                <div className="group/item my-[6px] flex h-[25px] w-[27px] items-center justify-center rounded-[3px] bg-white transition-colors hover:bg-primary">
                    <CartIcon className="h-[16px] w-[17px] transition-colors group-hover/item:text-white" />
                </div>
                <div className="group/item flex h-[25px] w-[27px] items-center justify-center rounded-[3px] bg-white transition-colors hover:bg-primary">
                    <SearchIcon className="h-[16px] w-[17px] transition-colors group-hover/item:text-white" />
                </div>
            </div>
        </div>
    </div>
);

ProductCard.Loading = Loading;

export default ProductCard;
