import Tippy from '@tippyjs/react/headless';
import { memo, useEffect, useRef, useState } from 'react';

import useDebounce from '~/hooks/useDebounce';
import { ClearIcon, SearchIcon } from '~/components/Icons';
import { cn } from '~/utils/cn';
import SearchService from '~/services/SearchService';
import Image from '~/components/Image';
import { images } from '~/assets/images';
import { buildImageUrl, formatNumber } from '~/utils/function';

interface Props {
    className?: string;
}

function Search({ className }: Props) {
    const [searchValue, setSearchValue] = useState('');
    const [searchResult, setSearchResult] = useState<any>();
    const [showResult, setShowResult] = useState(false);
    const [loaing, setLoading] = useState(false);

    const debounced = useDebounce(searchValue, 400);

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!debounced.trim()) {
            setSearchResult([]);
            return;
        }

        const fetchUser = async () => {
            setLoading(true);

            const { data } = await SearchService.search({
                name: debounced,
                limit: 5,
                page: 1,
            });
            setSearchResult(data);

            setLoading(false);
            // setShowResult(true)
        };
        fetchUser();
    }, [debounced]);

    const handleHideResult = () => {
        setShowResult(false);
    };

    return (
        <span>
            <Tippy
                visible={showResult && searchResult?.products?.length > 0}
                interactive
                render={() => {
                    return (
                        <div className="max-h-[400px] w-[365px] rounded-md shadow-[0_0_10px_#9c9c9c] scroll-2">
                            {searchResult?.products?.map((item: any) => {
                                const discount = item.discount;
                                const price = formatNumber(item.price);
                                let priceDis = !!discount
                                    ? formatNumber(item.price - (item.price * discount) / 100)
                                    : price;

                                return (
                                    <div
                                        key={item.id}
                                        className="flex h-[90px] w-full items-center border bg-white pl-2 pr-4"
                                    >
                                        <div className="size-[78px] shrink-0">
                                            <Image
                                                src={
                                                    item.product_colors[0].images.length > 0
                                                        ? buildImageUrl(item.product_colors[0].images[0])
                                                        : images.default_picture
                                                }
                                                className="rounded-md"
                                            />
                                        </div>
                                        <div className="ml-2 mt-4 h-full w-full">
                                            <h1 className="line-clamp-1 text-base font-[450]">{item.name}</h1>
                                            <p className="line-clamp-2 text-[14px] text-[#383838]">{item.name}</p>
                                            <p className="text-right">
                                                <span className="text-red-400">
                                                    {priceDis}
                                                    <sup className="">&#8363;</sup>
                                                </span>

                                                {discount && discount > 0 && (
                                                    <span className="ml-[5px] text-[13px] font-[350] text-[#464646] line-through">
                                                        {price}
                                                        <sup className="">&#8363;</sup>
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    );
                }}
                onClickOutside={handleHideResult}
            >
                <div
                    className={cn(
                        'flex h-10 w-[365px] items-center rounded-full bg-[#e5e7eb] pl-[16px] pr-[14px]',
                        className,
                    )}
                >
                    <input
                        className="h-full flex-1 bg-transparent outline-none"
                        type="text"
                        ref={inputRef}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onFocus={() => setShowResult(true)}
                        placeholder="Search"
                    />
                    {!!searchValue ? (
                        <button
                            className="hover:text-gray-400"
                            onClick={() => {
                                inputRef.current?.focus();
                                setSearchValue('');
                                setSearchResult([]);
                            }}
                        >
                            <ClearIcon className="h-[10px] w-[10px]" />
                        </button>
                    ) : (
                        <SearchIcon className="h-[18px] w-[18px]" />
                    )}
                </div>
            </Tippy>
        </span>
    );
}

export default memo(Search);
