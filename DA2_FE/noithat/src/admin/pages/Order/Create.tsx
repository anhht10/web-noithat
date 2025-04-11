import { useQuery } from '@tanstack/react-query';
import Tippy from '@tippyjs/react';
import { useState } from 'react';
import Search from '~/admin/components/Search';
import Table from '~/admin/components/Table';
import ProductService from '~/admin/services/ProductService';
import Button from '~/components/Button/Button';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowStart from '~/components/Icons/ArrowStart';
import Input from '~/components/Input/Input';
import SelectBox from '~/components/Select/SelectBox';
import useDebounce from '~/hooks/useDebounce';
import { tableData } from '~/Test/TestData';
import { buildImageUrl, formatCurrency, formatDate, formatNumber } from '~/utils/function';

const fetchListProducts = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await ProductService.getProductList(params);
};

const numberShows = [5, 10, 20, 30, 40, 100];

function CreateOrder() {
    const [page, setPage] = useState(1);
    const [limit, setlimit] = useState(10);
    const [inputValues, setInputValues] = useState<{ [key: string]: number }>({});

    const pageDebounce = useDebounce(page, 150);
    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-products', { page: pageDebounce, limit: limit }],
        queryFn: fetchListProducts,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const renderTable_1 = () => {
        const col = [
            <div className="flex *:mr-2">
                <p className="ml-1 min-w-[15px]">Id</p>
                <p>Name</p>
            </div>,
            'Price',
            'Quantity',
            'Amount',
            'Actions',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            rows = data.data.map((item: any) => {
                return {
                    data: [
                        <div className="flex items-center *:mr-2">
                            <p className="ml-1 min-w-[15px]">{item.id}</p>
                            <div className="flex items-center gap-x-2">
                                <Tippy content={item.name}>
                                    <p>{item.name}</p>
                                </Tippy>
                            </div>
                        </div>,
                        item.discount > 0 ? (
                            <Tippy content={`(1): sản phẩm có giảm giá: ${formatNumber(item.discount)}%`}>
                                <div className="max-w-[200px] truncate">
                                    {formatNumber(item.price)}
                                    <sup>(1)</sup>
                                </div>
                            </Tippy>
                        ) : (
                            <div className="max-w-[200px] truncate">{formatNumber(item.price)}</div>
                        ),
                        item.quantity,
                        <div>
                            <Input
                                value={inputValues[item.id] || '0'}
                                onChange={(e) => {
                                    if (Number(e.target.value) >= 0) {
                                        setInputValues({
                                            ...inputValues,
                                            [item.id]: Number(e.target.value), // Cập nhật giá trị trong state
                                        });
                                    }
                                }}
                                type="number"
                                className={{ input: 'px-2 focus-within:!outline-none hover:!outline-none' }}
                            />
                        </div>,
                        <div>
                            <Button>+</Button>
                        </div>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            // navigate(`${config.routes.admin.products}/${item.slug}`);
                        } else {
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className={['table-products', 'create-order-1']} />;
    };

    const renderTable_2 = () => {
        // const items = data?.data?.items;

        // const col = [
        //     <div className="flex *:mr-2">
        //         <p className="ml-2 min-w-[15px]">#</p>
        //         <p>Name</p>
        //     </div>,
        //     'Price',
        //     'Amount',
        //     'Total',
        // ];

        // let rows: any = [{ data: [] }];
        // if (data && data.success) {
        //     let i = 0;

        //     rows = items.map((item: any) => {
        //         return {
        //             data: [
        //                 <div className="flex items-center *:mr-2">
        //                     <p className="ml-2 min-w-[15px]">{++i}</p>
        //                     <div className="flex items-center gap-x-2">
        //                         <p className="text-wrap">{item.product_name} asdsd sd asfd </p>
        //                     </div>
        //                 </div>,
        //                 <div className="max-w-[200px] truncate">
        //                     {formatNumber(item.price)}
        //                     {item.discount > 0 && <sup>(1)</sup>}
        //                 </div>,
        //                 item.quantity,
        //                 // <Tippy content={item.short_des}>
        //                 <p className="truncate">{formatNumber(item.total)}</p>,
        //                 // </Tippy>,
        //             ],
        //             action: (e: any) => {
        //                 if (!e.target.dataset.checkbox) {
        //                     // navigate(`${config.routes.admin.products}/${item.slug}`);
        //                 } else {
        //                     // console.log(2);
        //                 }
        //             },
        //         };
        //     });
        // }
        return <Table col={tableData.col} rows={tableData.rows} className={['table-products', 'order1']} />;
    };

    return (
        <div className="mx-[25px] flex h-[99.8%] flex-col">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="text-[#3C3C3C]"> / </span>
                <span className="text-[#3C3C3C]"> Order </span>
                <span className="font-medium text-[#000]"> / </span>
                {/* <span className="font-medium text-[#2876FC]">{data?.data?.id}</span> */}
            </h1>

            <div className="mt-[20px] grid flex-1 grid-cols-[5.5fr,4.5fr] overflow-hidden rounded-[6px] pr-6">
                <div className="relative flex w-full flex-col rounded-[6px] bg-white">
                    <div className="top mx-4 my-3 flex justify-between">
                        <div className="flex items-center">
                            <p className="mr-[5px] text-[14px] font-[377] text-[#7A7A7A]">Showing</p>
                            <SelectBox
                                value={limit}
                                list_item={() => {
                                    return (
                                        <div className="">
                                            {numberShows.map((number) => {
                                                return (
                                                    <p
                                                        key={number}
                                                        onClick={() => setlimit(number)}
                                                        className="px-3 py-1 text-center hover:bg-[#e9e9e9]"
                                                    >
                                                        {number}
                                                    </p>
                                                );
                                            })}
                                        </div>
                                    );
                                }}
                            />
                        </div>
                        <div className="flex items-center">
                            <Search className="w-[210px]" />
                        </div>
                    </div>
                    <div className="absolute bottom-11 left-4 right-4 top-16 !overflow-x-auto scroll-2">
                        {renderTable_1()}
                    </div>
                    <div className="absolute bottom-0 left-5 right-5 flex h-11 items-center justify-end border-t-[1px] bg-white">
                        <p className="w-[85px]">
                            <span>{data?.data?.meta?.current_page}</span> - <span>{data?.data?.meta?.to}</span>
                            <i> / </i>
                            <span>{data?.data?.meta?.total}</span>
                        </p>
                        <Button
                            onClick={() => {
                                if (pageDebounce > 1) {
                                    setPage(1);
                                }
                            }}
                            disabled={pageDebounce <= 1}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowStart className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (pageDebounce > 1) {
                                    setPage((pre) => pre - 1);
                                }
                            }}
                            disabled={pageDebounce <= 1}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowLeft className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (pageDebounce < data?.data?.meta?.last_page) {
                                    setPage((pre) => pre + 1);
                                }
                            }}
                            disabled={pageDebounce >= data?.data?.meta?.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowRight className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (pageDebounce < data?.data?.meta?.last_page) {
                                    setPage(data?.data?.meta?.last_page);
                                }
                            }}
                            disabled={pageDebounce >= data?.data?.meta?.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowEnd className="h-3" />
                        </Button>
                    </div>
                </div>
                <div className="relative ml-5 flex flex-col rounded-[6px] bg-white px-6 py-2 text-[18px] text-black *:my-[6px]">
                    <div className="absolute bottom-[65px] left-4 right-4 top-6 scroll-2">
                        <div className="flex w-full flex-col items-center px-1">{renderTable_2()}</div>
                    </div>
                </div>
            </div>
            {/*  */}
        </div>
    );
}

export default CreateOrder;
