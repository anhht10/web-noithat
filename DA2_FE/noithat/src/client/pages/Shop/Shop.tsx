import { images } from '~/assets/images';
import Checkbox from '~/components/Checkbox/Checkbox';
import Sidebar from './components/Sidebar/Sidebar';
import Item from './components/Sidebar/Item';
import Banner from '~/client/components/Banner/Banner';
import ProductCard from '~/components/Card/Prod/ProductCard';
import ProductService from '~/client/services/ProductService';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { useEffect, useState } from 'react';
import { buildImageUrl, formatCurrencyShort } from '~/utils/function';
import CategoryService from '~/client/services/CategoryService';
import { Link } from 'react-router-dom';
import config from '~/config';
import ArrowIcon from '~/components/Icons/Arrow';
import { cn } from '~/utils/cn';
import DoubleRange from '~/client/components/Range/DoubleRange';
import useDebounce from '~/hooks/useDebounce';

const fetchListProducts = async ({ queryKey, pageParam }: any) => {
    const param: { category_ids?: []; color_names?: []; rg_price?: string } = {};

    if (queryKey[1].category_ids.length > 0) {
        param.category_ids = queryKey[1].category_ids;
    }

    if (queryKey[1].color_names.length > 0) {
        param.color_names = queryKey[1].color_names;
    }

    if (!!queryKey[1].rg_price) {
        param.rg_price = `${queryKey[1].rg_price[0]}|${queryKey[1].rg_price[1]}`;
    }

    return await ProductService.getProductList({ limit: 8, page: pageParam, ...param });
};

const fetchListCategory = async () => {
    return await CategoryService.getCategoryList();
};

const defaultColors = [
    {
        name: 'Đỏ',
        hex: '#FF0000',
    },
    {
        name: 'Cam',
        hex: '#FFA500',
    },
    {
        name: 'Vàng',
        hex: '#FFFF00',
    },
    {
        name: 'Lục',
        hex: '#008000',
    },
    {
        name: 'Lam',
        hex: '#0000FF',
    },
    {
        name: 'Tím',
        hex: '#800080',
    },
    {
        name: 'Đen',
        hex: '#000000',
    },
    {
        name: 'Nâu',
        hex: '#8B4513',
    },
    {
        name: 'Trắng',
        hex: '#FFFFFF',
    },
    {
        name: 'Xám',
        hex: '#808080',
    },
];

const rangePr: [number, number][] = [
    [0, 500000],
    [500000, 1000000],
    [1000000, 3000000],
    [3000000, 5000000],
    [5000000, 10000000],
    [10000000, 20000000],
];

function Shop() {
    const [stPrice, setStPrice] = useState<0 | 1>(1);

    const [selectedCategory, setSelectedCategory] = useState<number[]>([]);
    const [selectedColor, setSelectedColor] = useState<string[]>([]);
    const [rangPrice, setRangePrice] = useState<[number | 'min', number | 'max']>(['min', 'max']);

    const [openRgPrice, setOpenRgPrice] = useState(true);

    const debounceCategory = useDebounce(selectedCategory, 700);
    const debounceColor = useDebounce(selectedColor, 700);
    const debounceRange = useDebounce(rangPrice, 700);

    const { data: d_category, isLoading: l_category } = useQuery({
        queryKey: ['shop-get-categories'],
        queryFn: fetchListCategory,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const {
        data,
        isPending: isLoading,
        fetchNextPage,
    } = useInfiniteQuery({
        queryKey: [
            'shop-get-products',
            { category_ids: debounceCategory, color_names: debounceColor, rg_price: debounceRange },
        ],
        queryFn: fetchListProducts,
        initialPageParam: 1,
        getNextPageParam: (data) => {
            const cr = data?.meta?.current_page;
            const lt = data?.meta?.last_page;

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

    // const { data, isLoading } = useQuery({
    //     queryKey: ['shop-get-products', { limit: 10 }],
    //     queryFn: fetchListProducts,
    //     refetchOnWindowFocus: false,
    //     staleTime: 0,
    //     gcTime: 0,
    // });

    const handleAddItem = (id: number) => {
        setSelectedCategory((pre) => {
            if (pre.includes(id)) {
                return pre.filter((i) => i !== id);
            } else {
                return [...pre, id];
            }
        });
    };

    const handleAddItemColor = (name: string) => {
        setSelectedColor((pre) => {
            if (pre.includes(name)) {
                return pre.filter((i) => i !== name);
            } else {
                return [...pre, name];
            }
        });
    };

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
                        <span className="font-normal text-[#f1a12d]">/ shop</span>
                    </p>
                </div>
            </div>
            <div className="mx-auto flex max-w-max-w-content px-3 pb-[50px] pt-4">
                <Sidebar>
                    <Item isOpen={true} title="Danh mục sản phẩm">
                        {d_category?.data?.map((item: any) => (
                            <li key={item.id} className="*:py-2 *:pl-[18px] hover:bg-[#f5f7fa]">
                                <Checkbox
                                    onClick={() => {
                                        handleAddItem(item.id);
                                    }}
                                    isCheck={selectedCategory.includes(item.id)}
                                    label={item.title}
                                />
                            </li>
                        ))}
                        {l_category &&
                            [1, 2, 3, 4, 5, 7].map((item) => (
                                <li key={item} className="*:py-2 *:pl-[18px] hover:bg-[#f5f7fa]">
                                    <Checkbox.Loading />
                                </li>
                            ))}
                    </Item>
                    <>
                        <div className="my-[11px] flex items-center justify-between border-b border-b-black px-2 py-[2px]">
                            <h3 className="text-[18px] font-medium">Giá tiền</h3>
                            <button
                                onClick={() => {
                                    setOpenRgPrice(!openRgPrice);
                                }}
                            >
                                <ArrowIcon className={cn('w-[15px] transition-all', !openRgPrice && 'rotate-180')} />
                            </button>
                        </div>
                        {stPrice === 1 ? (
                            <div
                                className={cn('h-[105px] font-light transition-all', {
                                    'h-0 overflow-hidden': !openRgPrice,
                                })}
                            >
                                <div>
                                    <button
                                        onClick={() => setStPrice(1)}
                                        className={cn('border px-2 py-1 text-white', 'bg-blue-500')}
                                    >
                                        Custom
                                    </button>
                                    <button
                                        onClick={() => setStPrice(0)}
                                        className={cn(
                                            'border px-2 py-1 text-white',
                                            'bg-transparent text-black transition-colors',
                                        )}
                                    >
                                        Default
                                    </button>
                                </div>
                                <div className="relative py-2 pl-[18px]">
                                    <DoubleRange
                                        defaults={[0, 20000000]}
                                        onInputOne={(data: number) => {
                                            setRangePrice((pre) => [data, pre[1]]);
                                        }}
                                        onInputTwo={(data) => {
                                            setRangePrice((pre) => [pre[0], data]);
                                        }}
                                        listMin={[0, 500000, 1000000, 3000000, 5000000, 10000000]}
                                        listMax={[500000, 1000000, 3000000, 5000000, 10000000, 20000000]}
                                        max={20000000}
                                        minGap={250000}
                                        step={100000}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div
                                className={cn('h-[200px] font-light transition-all !scroll-2', { 'h-0': !openRgPrice })}
                            >
                                <div>
                                    <button
                                        onClick={() => setStPrice(1)}
                                        className={cn(
                                            'border px-2 py-1 text-white',
                                            'bg-transparent text-black transition-colors',
                                        )}
                                    >
                                        Custom
                                    </button>
                                    <button
                                        onClick={() => setStPrice(0)}
                                        className={cn('border px-2 py-1 text-white', 'bg-blue-500')}
                                    >
                                        Default
                                    </button>
                                </div>

                                <ul className="relative py-2">
                                    {rangePr.map((rg, key) => {
                                        console.log(rg);

                                        return (
                                            <li key={key} className="*:py-2 *:pl-[18px] hover:bg-[#f5f7fa]">
                                                <Checkbox
                                                    name="price-range"
                                                    type="radio"
                                                    onClick={() => {
                                                        setRangePrice(rg);
                                                    }}
                                                    isCheck={rg[0] === rangPrice[0] && rg[1] === rangPrice[1]}
                                                    label={
                                                        <div className="flex items-center">
                                                            {formatCurrencyShort(rg[0])} - {formatCurrencyShort(rg[1])}
                                                        </div>
                                                    }
                                                />
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </>
                    <Item isOpen={true} title="Màu">
                        {defaultColors.map((item) => {
                            return (
                                <li key={item.hex} className="*:py-2 *:pl-[18px] hover:bg-[#f5f7fa]">
                                    <Checkbox
                                        onClick={() => {
                                            handleAddItemColor(item.name);
                                        }}
                                        isCheck={selectedColor.includes(item.name)}
                                        label={
                                            <div className="flex items-center">
                                                <div
                                                    style={{ background: item.hex }}
                                                    className="mb-[1px] mr-2 size-[10px] rounded-full"
                                                ></div>
                                                <p>{item.name}</p>
                                            </div>
                                        }
                                    />
                                </li>
                            );
                        })}
                    </Item>
                    {/* <Item isOpen={true} title="Vật liệu">
                        <li>
                            <Checkbox label="Danh mục 1" />
                        </li>
                        <li>
                            <Checkbox label="Danh mục 2" />
                        </li>
                        <li>
                            <Checkbox label="Danh mục 3" />
                        </li>
                        <li>
                            <Checkbox label="Danh mục 4" />
                        </li>
                        <li>
                            <Checkbox label="Danh mục 5" />
                        </li>
                        <li>
                            <Checkbox label="Danh mục 6" />
                        </li>
                        <li>
                            <Checkbox label="Danh mục 7" />
                        </li>
                    </Item> */}
                </Sidebar>
                <section className={cn('flex-1', 'sm:ml-[10px]', 'md:ml-[16px]')}>
                    <header className="sticky top-[44px] z-[1] mb-6 bg-white/90 px-2 py-2 backdrop-blur-sm">
                        <h3 className="text-xl font-normal">Tất cả</h3>
                        <div>fill</div>
                    </header>
                    <div
                        className={cn(
                            'grid grid-cols-1 gap-[14px]',
                            'm-540:grid-cols-2',
                            'sm:grid-cols-3',
                            'md:grid-cols-2',
                            'lg:grid-cols-4',
                        )}
                    >
                        {data?.pages?.map((page) => {
                            return page?.data?.map((item: any) => (
                                <ProductCard
                                    to={item.slug}
                                    key={item.id}
                                    data={{
                                        id: item.id,
                                        title: item.name,
                                        price: item.price,
                                        discount: item.discount,
                                        sold: '100',
                                        rating: !!item.rating ? item.rating : 0,
                                        colors: !!item?.product_colors
                                            ? item?.product_colors.map((ii: any) => ii.colors)
                                            : [],
                                        image: buildImageUrl(item.product_colors?.[0]?.images?.[0]),
                                    }}
                                />
                            ));
                        })}

                        {isLoading && [1, 2, 3, 4].map((item) => <ProductCard.Loading key={item} />)}

                        <div ref={ref}></div>
                    </div>
                </section>
            </div>
        </>
    );
}

export default Shop;
