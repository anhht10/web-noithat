import { useQuery, useQueryClient } from '@tanstack/react-query';
import Tippy from '@tippyjs/react';
import TippyHeadless from '@tippyjs/react/headless';
import { useEffect, useState } from 'react';
import Search from '~/admin/components/Search';
import Table from '~/admin/components/Table';
import OrderService from '~/admin/services/OrderService';
import ProductService from '~/admin/services/ProductService';
import Button from '~/components/Button/Button';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowStart from '~/components/Icons/ArrowStart';
import Image from '~/components/Image';
import Input from '~/components/Input/Input';
import Message from '~/components/Message/Message';
import SelectBox from '~/components/Select/SelectBox';
import useDebounce from '~/hooks/useDebounce';
import useMutationHook from '~/hooks/useMutationHook';
import { buildImageUrl, formatNumber } from '~/utils/function';

interface Props {
    items?: any[];
    id: number;
}

const fetchListProducts = async ({ queryKey }: any) => {
    const params = queryKey[1];
    return await ProductService.getProductList(params);
};

const numberShows = [5, 10, 20, 30, 40, 100];

function ModalOrder({ items = [], id }: Props) {
    const [page, setPage] = useState(1);
    const [limit, setlimit] = useState(10);

    const [amount_l, setAmount_l] = useState<{ [key: string]: number }>({});
    const [quantity_l, setQuantity_l] = useState<{ [key: string]: number }>({});
    const [selectColor, setSelectColor] = useState<{ [key: string]: [number, string, string] }>({});

    const [listUpdate, setListUpdate] = useState<{}[]>(
        items.map((i: any) => {
            return { ...i, action: 'update', f_quantity: i.quantity };
        }),
    );

    const [amount_r, setAmount_r] = useState<{ [key: string]: [number, 'old' | 'new'] }>(() => {
        return items.reduce((newarr, item) => {
            newarr[`${item.product_id}-${item.color_id}`] = [item.quantity, 'old'];
            return newarr;
        }, {});
    });

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const pageDebounce = useDebounce(page, 150);
    const { data: d_product, isLoading } = useQuery({
        queryKey: ['admin-get-products', { page: pageDebounce, limit: limit }],
        queryFn: fetchListProducts,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const queryClient = useQueryClient();
    const mutation = useMutationHook(async (m_data: any) => OrderService.updateOrder(m_data.id, m_data.data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-products'] });
                await queryClient.invalidateQueries({ queryKey: ['admin-get-orders'] });
                await queryClient.invalidateQueries({ queryKey: ['admin-get-order'] });
                setMessage({ type: 'Success', text: 'Update successfully' });
            } else {
                setMessage({ type: 'Error', text: 'Update faild' });
            }
            handleShowMessage();
        },
    });

    useEffect(() => {
        setListUpdate(
            items.map((i: any) => {
                return { ...i, action: 'update', f_quantity: i.quantity };
            }),
        );
    }, [items]);

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleAddItem = (item: any, color: any) => {
        if (amount_l[item.id] > 0) {
            let existedIndex;

            if (!!color) {
                existedIndex = listUpdate.findIndex(
                    (i: any) =>
                        i.product_id === item.id &&
                        i.color_id === color[0] &&
                        i.action != 'delete' &&
                        i.action != 'update_prd',
                );
            } else {
                color = ['null'];
                existedIndex = listUpdate.findIndex(
                    (i: any) => i.product_id === item.id && i.action != 'delete' && i.action != 'update_prd',
                );
            }

            if (existedIndex >= 0) {
                // update item-color-id
                if (amount_r[`${item.id}-${color[0]}`][1] === 'old') {
                    const userResponse = confirm(
                        'Sản phẩm này đã có trong đơn hàng, thay đổi sẽ lấy giá hiện tại của sản phẩm',
                    );

                    if (userResponse) {
                        const qu = !!quantity_l[`${item.id}-${color[0]}`]
                            ? quantity_l[`${item.id}-${color[0]}`]
                            : item.product_colors[0]?.quantity;
                        const up_qu = qu - amount_l[item.id];
                        console.log(up_qu);

                        if (up_qu >= 0) {
                            setAmount_r({
                                ...amount_r,
                                [`${item.id}-${color[0]}`]: [
                                    amount_l[item.id] + amount_r[`${item.id}-${color[0]}`][0],
                                    'new',
                                ],
                            });
                            setQuantity_l({
                                ...quantity_l,
                                [`${item.id}-${color[0]}`]: qu - amount_l[item.id],
                            });
                            setAmount_l({
                                ...amount_l,
                                [item.id]: 0,
                            });
                        }
                    }
                } else {
                    const qu = !!quantity_l[`${item.id}-${color[0]}`]
                        ? quantity_l[`${item.id}-${color[0]}`]
                        : item.product_colors[0]?.quantity;
                    const up_qu = qu - amount_l[item.id];
                    if (up_qu >= 0) {
                        setAmount_r({
                            ...amount_r,
                            [`${item.id}-${color[0]}`]: [
                                amount_l[item.id] + amount_r[`${item.id}-${color[0]}`][0],
                                'new',
                            ],
                        });
                        setQuantity_l({
                            ...quantity_l,
                            [`${item.id}-${color[0]}`]: qu - amount_l[item.id],
                        });
                        setAmount_l({
                            ...amount_l,
                            [item.id]: 0,
                        });
                    }
                }
            } else {
                setListUpdate((pre) => {
                    const {
                        discount,
                        price,
                        id: product_id,
                        product_colors,
                        name: product_name,
                        slug: product_slug,
                    } = item;
                    const quantity = amount_l[item.id];

                    const qu = !!quantity_l[`${item.id}-${color[0]}`]
                        ? quantity_l[`${item.id}-${color[0]}`]
                        : item.product_colors[0]?.quantity;

                    setAmount_r({
                        ...amount_r,
                        [`${item.id}-${color[0]}`]: [quantity, 'new'],
                    });

                    setQuantity_l({
                        ...quantity_l,
                        [`${item.id}-${color[0]}`]: qu - quantity,
                    });

                    setAmount_l({
                        ...amount_l,
                        [item.id]: 0,
                    });

                    const total = quantity * (price - (price * discount) / 100);
                    const newitem = {
                        color: {
                            id: color[0],
                            name: color[2],
                            hex: color[1],
                        },
                        color_id: color[0],
                        discount,
                        discount_at_order: discount,
                        price,
                        price_at_order: price,
                        product_id,
                        product_images: product_colors[0].images,
                        product_name,
                        product_slug,
                        total,
                        total_at_order: total,
                        quantity,
                        f_quantity: 0,
                        action: 'create',
                    };

                    const ide = pre.findIndex((item: any) => item.action === 'delete');

                    if (ide !== -1) {
                        const l = pre.length;
                        const reide = ide;
                        const ud = [...pre];
                        const newitem_2 = { ...newitem, action: 'update' };

                        const udre: any = ud[reide];
                        if (udre.f_quantity !== 0) {
                            const udqty = { ...udre, action: 'update_prd' };

                            ud[reide] = { ...ud[reide], ...newitem_2 };

                            if (reide === l - 1) {
                                return [...ud, udqty];
                            } else {
                                const move = [...ud.filter((_, index) => index !== reide), ud[reide], udqty];
                                return move;
                            }
                        } else {
                            ud[reide] = { ...ud[reide], ...newitem_2 };
                            if (reide === l - 1) {
                                return ud;
                            } else {
                                const move = [...ud.filter((_, index) => index !== reide), ud[reide]];
                                return move;
                            }
                        }
                    } else {
                        return [...pre, newitem];
                    }
                    // if(ide !== -1) {
                    //     return pre.map((item: any) => item.action);

                    // }
                });
            }
        }
    };

    const handleRemoveItem = (item: any, color: any) => {
        const userResponse = confirm('Bạn có muốn xóa sản phẩm khỏi đơn hàng không');

        // if (!!!color) {
        // }

        if (userResponse) {
            if (d_product && d_product.success) {
                const product_1 = d_product.data.find((pre: any) => pre.id === item.product_id);

                const product = product_1.product_colors.find((i: any) => i.color_id === color);
                //
                // } else {
                // product = d_product.data.find((pre: any) => pre.id === item.product_id);
                //
                // }
                let quantity_product = 0;
                if (product) {
                    quantity_product = product.quantity;
                }
                const quantity_old = !!quantity_l[`${item.product_id}-${color}`]
                    ? quantity_l[`${item.product_id}-${color}`]
                    : quantity_product;

                if (!!color) {
                    console.log(1);

                    setListUpdate(
                        (pre) =>
                            pre
                                .map((i: any) => {
                                    if (i.color_id === color && i.product_id == item.product_id) {
                                        if (i.action == 'update') {
                                            return { ...item, action: 'delete' };
                                        } else if (i.action == 'update_prd') {
                                            return i;
                                        } else {
                                            return null;
                                        }
                                    }
                                    return i;
                                })
                                .filter((i: any) => i !== null),
                        // pre.filter((i: any) => !(i.product_id === item.product_id && i.color_id === color)),
                    );
                } else {
                    console.log(2);

                    color = 'null';
                    setListUpdate(
                        (pre) =>
                            pre
                                .map((i: any) => {
                                    if (i.product_id == item.product_id) {
                                        if (i.action == 'update') {
                                            return { ...item, action: 'delete' };
                                        } else {
                                            return null;
                                        }
                                    }
                                    return i;
                                })
                                .filter((i: any) => i !== null),
                        // pre.filter((i: any) => i.product_id !== item.product_id)
                    );
                }
                setQuantity_l({
                    ...quantity_l,
                    [`${item.product_id}-${color}`]: quantity_old + amount_r[`${item.product_id}-${color}`][0],
                });
                setAmount_r({ ...amount_r, [`${item.product_id}-${color[0]}`]: [0, 'new'] });
            }
        }
    };

    const handleUpdate = () => {
        // 'items.*.id'        => 'integer',
        //  'items.*.product_id'=> 'required|integer|exists:products,id',
        //  'items.*.quantity'  => 'required|integer|min:1',
        //     'items.*.f_quantity'=> 'integer',
        //     'items.*.color_id'  => 'required|integer|exists:colors,id',
        //     'items.*.price'     => 'required|numeric|min:0',
        //     'items.*.discount'  => 'required|numeric|min:0|max:100',
        //     'items.*.note'      => 'string',
        //     'items.*.action'    => 'required|string|in:update,delete,create,update_prd',
        const items = listUpdate.map((item: any) => {
            const {
                id,
                product_id,
                f_quantity,
                color_id,
                price_at_order: price_old,
                price: price_new,
                discount_at_order: dis_old,
                discount: dis_new,
                note,
                action,
            } = item;

            const am = amount_r[`${product_id}-${color_id}`];
            const quantity = am[0];
            const isNew = am[1] === 'new' ? true : false;
            const price = isNew ? price_new : price_old;
            const discount = isNew ? dis_new : dis_old;

            return { id, product_id, quantity, f_quantity, color_id, price, discount, note, action };
        });

        const data = { items };

        mutation.mutate({ id, data });
    };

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
        if (d_product && d_product.success) {
            rows = d_product.data.map((item: any) => {
                const rs = item.product_colors.map((i: any) => {
                    return i.quantity;
                });
                const cl = !!selectColor[item.id]?.[0] ? selectColor[item.id][0] : item.product_colors?.[0].color_id;
                const q =
                    !!quantity_l[`${item.id}-${cl}`] || quantity_l[`${item.id}-${cl}`] === 0
                        ? quantity_l[`${item.id}-${cl}`]
                        : rs[0];

                const image_select = !!selectColor[item.id]?.[0]
                    ? item?.product_colors.find((i: any) => i.color_id === selectColor[item.id][0])?.images?.[0]
                    : item?.product_colors?.[0]?.images?.[0];
                return {
                    data: [
                        <div className="relative">
                            <div className="flex items-center truncate *:mr-2">
                                <p className="ml-1 min-w-[15px]">{item.id}</p>
                                {/* <div className="relative "> */}
                                <Image
                                    className="size-14 flex-shrink-0 rounded-[5px]"
                                    src={buildImageUrl(image_select)}
                                />
                                {/* </div> */}
                                <Tippy content={item.name}>
                                    <p className="line-clamp-2 truncate text-wrap">{item.name}</p>
                                </Tippy>
                            </div>
                            {item.product_colors && item.product_colors?.length > 0 && (
                                <TippyHeadless
                                    interactive
                                    render={() => {
                                        return (
                                            <div className="max-h-[300px] border bg-white py-1 scroll-2">
                                                {item.product_colors.map((c: any, index: number) => {
                                                    return (
                                                        <label
                                                            key={c.id}
                                                            className="flex items-center p-2 hover:bg-[#e5e7eb]"
                                                        >
                                                            <input
                                                                checked={
                                                                    !!selectColor[item.id]
                                                                        ? selectColor[item.id][0] === c.color_id
                                                                        : index === 0
                                                                }
                                                                onChange={(e) => {
                                                                    setSelectColor({
                                                                        ...selectColor,
                                                                        [item.id]: [
                                                                            c.color_id,
                                                                            c.colors.hex,
                                                                            c.color.name,
                                                                        ],
                                                                    });
                                                                    setQuantity_l((pre) => {
                                                                        if (!!pre[`${item.id}-${c.color_id}`]) {
                                                                            const qty = pre[`${item.id}-${c.color_id}`];
                                                                            return {
                                                                                ...pre,
                                                                                [`${item.id}-${c.color_id}`]: qty,
                                                                            };
                                                                        } else {
                                                                            const qty = c.quantity;
                                                                            return {
                                                                                ...pre,
                                                                                [`${item.id}-${c.color_id}`]: qty,
                                                                            };
                                                                        }
                                                                    });

                                                                    setAmount_l({
                                                                        ...amount_l,
                                                                        [item.id]: 0,
                                                                    });
                                                                }}
                                                                type="radio"
                                                                name={`selectColor-${item.id}`}
                                                                value={c.color_id}
                                                            />
                                                            <div
                                                                style={{ background: c.colors.hex }}
                                                                className="ml-2 size-3 rounded-full"
                                                            ></div>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        );
                                    }}
                                >
                                    <div
                                        style={{
                                            background: !!selectColor[item.id]
                                                ? selectColor[item.id][1]
                                                : item.product_colors?.[0].colors.hex,
                                        }}
                                        className="absolute left-[68px] top-1 size-3 rounded-full"
                                    ></div>
                                </TippyHeadless>
                            )}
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
                        // (() => {
                        //     const rs = item.product_colors.map((i: any) => {
                        //         return i.quantity;
                        //     });
                        //     const cl = !!selectColor[item.id]?.[0]
                        //         ? selectColor[item.id][0]
                        //         : item.product_colors?.[0].color_id;
                        //     const q =
                        //         !!quantity_l[`${item.id}-${cl}`] || quantity_l[`${item.id}-${cl}`] === 0
                        //             ? quantity_l[`${item.id}-${cl}`]
                        //             : rs[0];

                        //     return q;
                        // })(),
                        q,
                        <div>
                            <Input
                                value={amount_l[item.id] || '0'}
                                onChange={(e) => {
                                    if (Number(e.target.value) >= 0) {
                                        const range = Number(e.target.value);
                                        // const rs = item.product_colors.map((i: any) => {
                                        //     return i.quantity;
                                        // });

                                        // const cl = !!selectColor[item.id]?.[0]
                                        //     ? selectColor[item.id][0]
                                        //     : item.product_colors?.[0].color_id;

                                        // const q =
                                        //     !!quantity_l[`${item.id}-${cl}`] || quantity_l[`${item.id}-${cl}`] === 0
                                        //         ? quantity_l[`${item.id}-${cl}`]
                                        //         : rs[0];
                                        // console.log(q);

                                        if ((!!q || q === 0) && q - range >= 0) {
                                            setAmount_l({
                                                ...amount_l,
                                                [item.id]: Number(e.target.value),
                                            });
                                        }
                                    }
                                }}
                                type="number"
                                className={{ input: 'px-2 focus-within:!outline-none hover:!outline-none' }}
                            />
                        </div>,
                        <div className="ml-3">
                            <Button
                                onClick={() => {
                                    console.log();

                                    handleAddItem(
                                        item,
                                        selectColor[item.id] ??
                                            (!!item.product_colors[0]?.color_id
                                                ? [
                                                      item.product_colors[0]?.color_id,
                                                      item.product_colors[0]?.colors.hex,
                                                      item.product_colors[0]?.colors.name,
                                                  ]
                                                : undefined),
                                    );
                                }}
                                primary
                                className="size-7 rounded-full p-0 text-[20px]"
                            >
                                +
                            </Button>
                        </div>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            // navigate(`${config.routes.admin.products}/${item.slug}`);
                        } else {
                            console.log(2);
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className={['table-products', 'create-order-1']} />;
    };

    const renderTable_2 = () => {
        // const items = data?.data?.items;

        const col = [
            <div className="flex *:mr-2">
                <p className="ml-1 min-w-[15px]">#</p>
                <p className="min-w-[15px]">Id</p>
                <p>Name</p>
            </div>,
            'Price',
            'Amount',
            'Total',
            'Action',
        ];

        let rows: any = [{ data: [] }];
        if (!!listUpdate) {
            let i = 0;
            const list = listUpdate.filter((item: any) => !(item?.action === 'delete' || item.action === 'update_prd'));
            rows = list.map((item: any) => {
                const price =
                    amount_r[`${item.product_id}-${item.color_id}`][1] === 'new' ? item.price : item.price_at_order;

                const discount =
                    amount_r[`${item.product_id}-${item.color_id}`][1] === 'new'
                        ? item.discount
                        : item.discount_at_order;

                const amount = amount_r[`${item.product_id}-${item.color_id}`][0];
                const total = amount * (price - (price * discount) / 100);

                return {
                    data: [
                        <div className="flex items-center truncate *:mr-2">
                            <p className="ml-1 min-w-[15px]">{++i}</p>
                            <p className="min-w-[15px]">{item.product_id}</p>
                            <div className="relative">
                                <Image
                                    className="size-14 flex-shrink-0 rounded-[5px]"
                                    src={buildImageUrl(item?.product_images?.[0])}
                                />
                                <div
                                    style={{ background: item.color.hex }}
                                    className="absolute right-1 top-1 size-[10px] rounded-full"
                                ></div>
                            </div>
                            <Tippy content={item.product_name}>
                                <p className="line-clamp-2 truncate text-wrap">{item.product_name}</p>
                            </Tippy>
                        </div>,
                        discount != item.discount || price != item.price || discount > 0 ? (
                            <Tippy
                                content={
                                    <div className="text-xs">
                                        {discount != item.discount && (
                                            <p>(+): giảm giá có biến đổi: {formatNumber(item.discount)}%</p>
                                        )}
                                        {price != item.price && <p>(+): giá có biến đổi: {formatNumber(item.price)}</p>}
                                        {discount > 0 && <p>(+): sản phẩm có giảm giá: {formatNumber(discount)}%</p>}
                                    </div>
                                }
                            >
                                <div className="max-w-[200px] truncate">
                                    {formatNumber(price)}
                                    <sup>(*)</sup>
                                </div>
                            </Tippy>
                        ) : (
                            <div className="max-w-[200px] truncate">{formatNumber(price)}</div>
                        ),
                        <div>
                            <Input
                                value={amount || '0'}
                                onChange={(e) => {
                                    if (Number(e.target.value) >= 1) {
                                        const range =
                                            Number(e.target.value) - amount_r[`${item.product_id}-${item.color_id}`][0];

                                        const findp = d_product?.data?.find((i: any) => item.product_id === i.id);
                                        const find = findp.product_colors.find(
                                            (i: any) => i.color_id === item.color_id,
                                        );

                                        const q =
                                            !!quantity_l[`${item.product_id}-${item.color_id}`] ||
                                            quantity_l[`${item.product_id}-${item.color_id}`] === 0
                                                ? quantity_l[`${item.product_id}-${item.color_id}`]
                                                : find.quantity;

                                        if ((!!q || q === 0) && q - range >= 0) {
                                            if (amount_r[`${item.product_id}-${item.color_id}`][1] === 'old') {
                                                if (range > 0) {
                                                    console.log('a', 1);
                                                    const userResponse = confirm(
                                                        'Khi thêm sản phẩm này giá sẽ được áp dụng với giá hiện tại của sản phẩm',
                                                    );
                                                    if (userResponse) {
                                                        setAmount_r({
                                                            ...amount_r,
                                                            [`${item.product_id}-${item.color_id}`]: [
                                                                Number(e.target.value),
                                                                'new',
                                                            ],
                                                        });
                                                        setQuantity_l({
                                                            ...quantity_l,
                                                            [`${item.product_id}-${item.color_id}`]: q - range,
                                                        });
                                                    }
                                                } else {
                                                    console.log('a', 2);

                                                    setAmount_r({
                                                        ...amount_r,
                                                        [`${item.product_id}-${item.color_id}`]: [
                                                            Number(e.target.value),
                                                            'old',
                                                        ],
                                                    });
                                                    console.log(`${item.product_id}-${item.color_id}`, q - range);

                                                    setQuantity_l({
                                                        ...quantity_l,
                                                        [`${item.product_id}-${item.color_id}`]: q - range,
                                                    });
                                                }
                                            } else {
                                                console.log('a', 3);

                                                setAmount_r({
                                                    ...amount_r,
                                                    [`${item.product_id}-${item.color_id}`]: [
                                                        Number(e.target.value),
                                                        'new',
                                                    ],
                                                });
                                                setQuantity_l({
                                                    ...quantity_l,
                                                    [`${item.product_id}-${item.color_id}`]: q - range,
                                                });
                                            }
                                        }
                                    }
                                }}
                                type="number"
                                className={{ input: 'px-2 focus-within:!outline-none hover:!outline-none' }}
                            />
                        </div>,
                        formatNumber(total),
                        <div className="ml-3">
                            <Button
                                onClick={() => handleRemoveItem(item, item.color_id)}
                                primary
                                className="size-7 rounded-full p-0 text-[20px]"
                            >
                                -
                            </Button>
                        </div>,
                    ],
                    action: (e: any) => {
                        if (!e.target.dataset.checkbox) {
                            // navigate(`${config.routes.admin.products}/${item.slug}`);
                        } else {
                            console.log(2);
                        }
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className={['table-products', 'create-order-2']} />;
    };
    useEffect(() => {
        console.log('qty', quantity_l);
    }, [quantity_l]);

    return (
        <div className="relative flex h-[650px] w-[1450px] flex-1 overflow-hidden rounded-[6px] bg-[#e5e7eb] px-3">
            <Message isShow={show} location="right" data={message} />
            {/* <Button
                className="absolute bottom-1/2 right-1/2 z-40"
                onClick={() => {
                    console.log('irem', selectColor);
                }}
                primary
            >
                hi
            </Button> */}
            <div className="my-3 grid flex-1 grid-cols-[5fr,5fr] overflow-hidden rounded-[6px]">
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
                            <span>{d_product?.meta?.current_page}</span> - <span>{d_product?.meta?.to}</span>
                            <i> / </i>
                            <span>{d_product?.meta?.total}</span>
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
                                if (pageDebounce < d_product?.meta?.last_page) {
                                    setPage((pre) => pre + 1);
                                }
                            }}
                            disabled={pageDebounce >= d_product?.meta?.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowRight className="h-3" />
                        </Button>
                        <Button
                            onClick={() => {
                                if (pageDebounce < d_product?.meta?.last_page) {
                                    setPage(d_product?.meta?.last_page);
                                }
                            }}
                            disabled={pageDebounce >= d_product?.meta?.last_page}
                            className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                        >
                            <ArrowEnd className="h-3" />
                        </Button>
                    </div>
                </div>
                <div className="relative ml-3 flex w-full flex-col rounded-[6px] bg-white">
                    <div className="top mx-4 my-3 flex justify-between">
                        <div className="flex items-center">
                            <p className="mr-[5px] text-[14px] font-[377] text-[#7A7A7A]">Showing</p>
                            <SelectBox />
                        </div>
                        <div className="flex items-center">
                            <Search className="w-[210px]" />
                        </div>
                    </div>
                    <div className="absolute bottom-11 left-4 right-4 top-16 !overflow-x-auto scroll-2">
                        {renderTable_2()}
                    </div>
                    <div className="absolute bottom-0 left-5 right-5 flex h-11 items-center justify-end border-t-[1px] bg-white">
                        <Button primary className="bg-[#ff6d7b] p-2 hover:bg-[#ff5062]">
                            Cancel
                        </Button>
                        <Button onClick={handleUpdate} primary className="ml-2 bg-[#6d9bff] p-2 hover:bg-[#5087ff]">
                            Update
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ModalOrder;
