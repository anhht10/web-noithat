import Button from '~/components/Button/Button';
import { Minus, Plus } from '~/components/Icons';
import Image from '~/components/Image';
import { cn } from '~/utils/cn';
import { formatCurrency } from '~/utils/function';

export interface DataPRDL {
    id: string;
    prod_id: number;
    title: string;
    slug: string;
    price: number;
    amount: number;
    image?: string;
    shortdes?: string;
    total_price?: number;
    color?: { id: number; hex: string };
    discount?: number;
}

interface Props {
    data: DataPRDL;
    className?: {
        wrapper?: string;
        left?: string;
        rigth?: string;
    };

    amountChange?: boolean;
    onIncreaseCb?: (e?: any) => void;
    onDecreaseCb?: (e?: any) => void;
    displayTotal?: boolean;
}
function ProductCardLeft({
    data,
    displayTotal,
    className,
    amountChange,
    onDecreaseCb = () => {},
    onIncreaseCb = () => {},
}: Props) {
    return (
        <div className={cn('mt-2 flex max-h-[78px]', className?.wrapper)}>
            <div className={cn('relative size-[78px] shrink-0', className?.left)}>
                {data?.color && (
                    <div
                        className="absolute right-1 top-1 size-3 rounded-full bg-black"
                        style={{
                            background: data?.color.hex,
                        }}
                    ></div>
                )}
                <Image src={data?.image} />
            </div>
            <div className={cn('ml-2 flex w-[240px] flex-col', className?.rigth)}>
                {amountChange ? (
                    <div className="mt-[2px] flex">
                        <div className="mr-[6px] text-[15px] leading-[18px]">
                            <h1 className="line-clamp-2">{data.title}</h1>
                        </div>
                        <div className="ml-auto flex h-[27px] w-[85px] shrink-0 items-center justify-between border">
                            <Button
                                onClick={onDecreaseCb}
                                className="!opacity-1 flex size-[27px] items-center justify-center rounded-none border-r-[#e5e7eb] p-0 text-[14px] text-black hover:bg-[#e9e9e9]"
                            >
                                <Minus className="w-[10px]" />
                            </Button>
                            <p className="mt-1 text-[14px]">{data.amount}</p>
                            <Button
                                onClick={onIncreaseCb}
                                className="!opacity-1 flex size-[27px] items-center justify-center rounded-none border-l-[#e5e7eb] p-0 text-[14px] text-black hover:bg-[#e9e9e9]"
                            >
                                <Plus className="w-[10px]" />
                            </Button>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="mt-[2px] flex text-[16px]">
                            <h1 className="line-clamp-2">{data.title}</h1>
                            &ensp;<span>x{data.amount}</span>
                        </div>
                        <p className="line-clamp-2 text-[14px] font-light">{data.shortdes}</p>
                    </>
                )}
                <div className="ml-auto mt-auto text-[14px]">
                    <p>
                        giá:{' '}
                        {!displayTotal ? (
                            <>
                                <span className="text-red-300">
                                    {formatCurrency(
                                        !!data?.discount
                                            ? data.price - (data.price * data?.discount) / 100
                                            : data.price,
                                    )}
                                </span>
                                {!!data?.discount && data?.discount > 0 && (
                                    <del className="ml-2 font-[330] text-[#a2a2a2]">{formatCurrency(data.price)}</del>
                                )}
                            </>
                        ) : (
                            formatCurrency(data.total_price)
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ProductCardLeft;
