import Tippy from '@tippyjs/react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Table from '~/admin/components/Table';
import { images } from '~/assets/images';
import Banner from '~/client/components/Banner/Banner';
import NotifyService from '~/client/services/NotifyService';
import OrderService from '~/client/services/OrderService';
import PaymentService from '~/client/services/PaymentService';
import Button from '~/components/Button/Button';
import ProductCard from '~/components/Card/Prod/ProductCard';
import ProductCardLeft, { DataPRDL } from '~/components/Card/Prod/ProductCartLeft';
import Checkbox from '~/components/Checkbox/Checkbox';
import Image from '~/components/Image';
import Message from '~/components/Message/Message';
import Modal from '~/components/Modal/Modal';
import ModalOrderDetail from '~/components/Modal/Order/ModalOrderDetail';
import config from '~/config';
import { useAppDispatch, useAppSelector } from '~/redux/hooks';
import { updateCart } from '~/redux/slides/cartSlide';
import { RootState } from '~/redux/store';
import { cn } from '~/utils/cn';
import { buildImageUrl, formatCurrency, formatDate, formatNumber } from '~/utils/function';

export interface CartData {
    id: string;
    prod_id: number;
    title: string;
    price: number;
    amount: number;
    discount?: number;
    total_price?: number;
    color?: { id: number; hex: string };
    image?: string;
    slug: string;
    user_id?: Number;
    shortdes: string;
    date?: string;
}

type Position = [number, number];

function Cart() {
    const user = useAppSelector((state: RootState) => state.user);
    const navigate = useNavigate();
    const [checkedList, setCheckedList] = useState<string[]>([]);
    const [oderItems, setOderItems] = useState<DataPRDL[]>([]);
    const [openModal, setOpenModal] = useState(false);

    const dispatch = useAppDispatch();

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const handleAddItem = (id: string) => {
        setCheckedList((pre) => {
            if (pre.includes(id)) {
                return pre.filter((i) => i !== id);
            } else {
                return [...pre, id];
            }
        });
    };

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };
    const handleAddItemToOrder = () => {
        const data: CartData[] = JSON.parse(localStorage.getItem(`cart-items[${user.id}]`)!) || [];

        const rs: DataPRDL[] = data
            .filter((item) => checkedList.includes(item.id))
            .map((item) => ({
                id: item.id,
                prod_id: item.prod_id,
                slug: item.slug,
                title: item.title,
                price: item.price,
                total_price: item.total_price,
                image: item.image,
                color: item.color,
                amount: item.amount,
                discount: item.discount,
            }));

        setOderItems(rs);
    };

    const renderTable = () => {
        const data: CartData[] = JSON.parse(localStorage.getItem(`cart-items[${user.id}]`)!) || [];

        const col = [
            <div className="flex *:mr-[13px]">
                <Checkbox
                    className={{ label: '!mr-[6px] px-[8px]', box: 'size-[12px]' }}
                    onClick={() => {
                        if (checkedList.length === data?.length) {
                            setCheckedList([]);
                        } else {
                            setCheckedList([]);

                            data.forEach((item: any) => {
                                setCheckedList((pre) => [...pre, item.id]);
                            });
                        }
                    }}
                    isCheck={checkedList.length === data?.length}
                />
                <p className="min-w-[15px]">#</p>
                <p>Name</p>
            </div>,
            'Price',
            'Amount',
            'Color',
            'total_price',
        ];

        let rows: any = [{ data: [] }];
        let i = 0;
        rows = data.map((item) => {
            const discount = item.discount;
            const price = formatNumber(item.price);
            let priceDis = !!discount ? formatNumber(item.price - (item.price * discount) / 100) : price;

            const amount = formatNumber(item.amount);
            const total_price = formatCurrency(item.total_price);
            // console.log(item.discount! > 0);

            return {
                data: [
                    <div className="flex items-center *:mr-[13px]">
                        <Checkbox
                            className={{ label: '!mr-[6px] h-[30px] px-[8px]', box: 'size-[12px]' }}
                            isCheck={checkedList.includes(item.id)}
                        />
                        <p className="min-w-[15px]">{++i}</p>
                        <div className="flex items-center gap-x-2">
                            <Image
                                className="size-14 flex-shrink-0 rounded-[5px]"
                                src={buildImageUrl(item?.image ?? '')}
                            />
                            <Tippy content={item.title}>
                                <p className="truncate">{item.title}</p>
                            </Tippy>
                        </div>
                    </div>,
                    <div className="max-w-[200px] truncate font-[460]">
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
                    </div>,
                    amount,
                    <Tippy content={item.shortdes}>
                        {item?.color && (
                            <div
                                className="right-1 top-1 size-3 rounded-full bg-black"
                                style={{
                                    background: item?.color.hex,
                                }}
                            ></div>
                        )}
                    </Tippy>,
                    <Tippy content={total_price}>
                        <div className="max-w-[200px] truncate">{total_price}</div>
                    </Tippy>,
                ],
                action: (e: any) => {
                    handleAddItem(item.id);
                },
            };
        });

        return <Table col={col} rows={rows} className="table-products-cart" />;
    };

    const handleSummit = async (data: {
        user: { id: Number | undefined; name: string; address: string; phone: number | string; coordinate: Position };
        paymentMethod: { id: number; type: string };
        voucherId?: number;
    }) => {
        let status = 'pending';
        const us = data.user;
        // let userId = 1;
        // if (!!us.id) {
        //  userId = us.id;
        // }

        const shipping_address = us.address;
        const coordinate = us.coordinate;
        const phone_number = us.phone;
        const items = oderItems.map((item) => {
            const product_id = item.prod_id;
            const quantity = item.amount;
            const color_id = !!item.color?.id ? item.color.id : 1;
            const note = '-';
            return { product_id, quantity, color_id, note };
        });

        const dt = {
            status,
            shipping_address,
            phone_number,
            items,
            coordinate,
        };

        if (us.id) {
            const st = await OrderService.createOrder(us.id, dt);

            if (st.success) {
                if (data.paymentMethod.type === 'online') {
                    console.log(st.data.total_price);

                    const url = await PaymentService.createPayment(us.id, st.data.id, {
                        total: st.data.total_price,
                        order_info: 'THANH_TOAN_HOA_DON',
                        return_url: 'http://localhost:5173/cart/list',
                    });

                    window.location.href = url.data;

                    return undefined;
                } else {
                    const dd: CartData[] = JSON.parse(localStorage.getItem(`cart-items[${user.id}]`)!) || [];
                    const afrmprd = dd.filter((item) => !oderItems.some((i) => i.id === item.id));
                    localStorage.setItem(`cart-items[${user.id}]`, JSON.stringify(afrmprd));
                    setOderItems([]);
                    dispatch(updateCart({ user_id: user.id, quantity: afrmprd.length, cg: 0 }));

                    NotifyService.createNotify(user.id, {
                        title: 'Đơn hàng mới',
                        message: 'Có đơn hàng mới vừa được đặt (chưa được thanh toán)',
                        user_type: 'client',
                    });

                    return { text: 'done', type: 'Success' };
                }
            } else {
                return { text: 'Mặt hàng đã hết', type: 'Error' };
            }
        }

        return { text: 'Đặt hàng thất bại', type: 'Error' };
    };

    useEffect(() => {
        const ft = async () => {
            const params = new URLSearchParams(window.location.search);
            const vnpTransactionStatus = params.get('vnp_TransactionStatus');
            const vnpSecureHash = params.get('vnp_SecureHash');
            const b: { [key: string]: any } = {};
            params.forEach((value, key) => {
                b[key] = value;
            });

            // console.log(b);

            if (vnpTransactionStatus && vnpSecureHash && !!user.id) {
                // Gửi dữ liệu xác thực về backend để kiểm tra
                const paymentData = {
                    vnp_TransactionStatus: vnpTransactionStatus,
                    vnp_SecureHash: vnpSecureHash,
                    vnp_Amount: params.get('vnp_Amount'),
                    vnp_BankCode: params.get('vnp_BankCode'),
                    vnp_CardType: params.get('vnp_CardType'),
                    vnp_OrderInfo: params.get('vnp_OrderInfo'),
                    vnp_PayDate: params.get('vnp_PayDate'),
                    vnp_ResponseCode: params.get('vnp_ResponseCode'),
                    vnp_TmnCode: params.get('vnp_TmnCode'),
                    vnp_TransactionNo: params.get('vnp_TransactionNo'),
                    vnp_TxnRef: params.get('vnp_TxnRef'),
                    vnp_BankTranNo: params.get('vnp_BankTranNo'),
                };

                console.log(paymentData);

                const result = await PaymentService.returnResult(user.id, paymentData);

                if (result.success) {
                    console.log(result?.data?.items);

                    const dd: CartData[] =
                        JSON.parse(localStorage.getItem(`cart-items[${result?.data.user_id}]`)!) || [];

                    const afrmprd = dd.filter(
                        (item) =>
                            !result?.data?.items.some(
                                (i: any) => i.product_id === item.prod_id && i.color_id === item?.color?.id,
                            ),
                    );

                    localStorage.setItem(`cart-items[${result?.data.user_id}]`, JSON.stringify(afrmprd));
                    setOderItems([]);
                    dispatch(updateCart({ user_id: user.id, quantity: dd.length, cg: 0 }));

                    NotifyService.createNotify(user.id, {
                        title: 'Đơn hàng mới',
                        message: 'Có đơn hàng mới vừa được đặt (đã được thanh toán)',
                        user_type: 'client',
                    });

                    setMessage({ type: 'Success', text: 'Thanh toán thành công' });
                    handleShowMessage();
                } else {
                    setMessage({ type: 'Error', text: 'Thanh toán thất bại' });
                    handleShowMessage();
                }
            }
        };

        ft();
    }, [window.location.search, user]);

    return (
        <div>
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
                <Message className="top-[80px]" isShow={show} location="right" data={message} />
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
                        {/* <Link
                            to={config.routes.client.shop}
                            className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                        >
                            shop
                        </Link> */}
                        <span className="font-normal text-[#f1a12d]">cart</span>
                    </p>
                </div>
            </section>
            <section className="mx-auto max-w-max-w-content px-3 pb-[50px] pt-4">
                <div className={cn('lg:flex')}>
                    <div className="flex-1 !overflow-x-auto">
                        <div className="mb-2 flex min-h-[32px] justify-between">
                            <h2 className="text-[20px] font-medium">Giỏ hàng</h2>
                            <div>
                                <Button
                                    className="!opacity-1 ml-3 min-h-[32px] bg-[#ff7b6d] text-[14px] hover:bg-[#f66555]"
                                    primary
                                >
                                    Take out
                                </Button>
                                <Button
                                    onClick={handleAddItemToOrder}
                                    className="!opacity-1 ml-3 min-h-[32px] bg-[#6D9BFF] text-[14px] hover:bg-[#5087ff]"
                                    primary
                                >
                                    Add
                                </Button>

                                <Button
                                    disabled={oderItems.length <= 0}
                                    onClick={() => setOpenModal(true)}
                                    className="!opacity-1 ml-3 min-h-[32px] bg-[#6D9BFF] text-[14px] hover:bg-[#5087ff]"
                                    primary
                                >
                                    Order
                                </Button>
                            </div>
                        </div>
                        <div className="!overflow-x-auto scroll-2">{renderTable()}</div>
                    </div>
                    <div
                        className={cn(
                            'flex flex-col rounded-[6px] border bg-white p-3 text-[18px] text-black *:my-[6px]',
                            'w-full',
                            'lg:ml-3 lg:w-[420px]',
                        )}
                    >
                        <div className="flex flex-col items-center">
                            <h3 className="text-xl font-medium">Tạo đơn hàng</h3>
                            <div className="w-full text-[14px] *:leading-[1.2]">
                                {/* <p>Số HD: {data?.data.id}</p> */}
                                <p className="flex justify-between">
                                    <span>Ngày lập: {formatDate(new Date(), 'dd/MM/yy')}</span>
                                </p>
                            </div>
                            <div className="w-full py-1">
                                {oderItems.map((item) => (
                                    <ProductCardLeft
                                        onDecreaseCb={() => {
                                            if (item.amount > 1) {
                                                setOderItems((pre) => {
                                                    const ud = pre.map((p) => {
                                                        if (p.id === item.id) {
                                                            const amount = p.amount - 1;
                                                            const dis = !!p?.discount ? p.discount : 0;
                                                            const price = Number(p.price);
                                                            const total = amount * (price - (price * dis) / 100);
                                                            console.log('t', total);

                                                            return { ...p, total_price: total, amount };
                                                        } else {
                                                            return p;
                                                        }
                                                    });

                                                    return ud;
                                                });
                                            }
                                        }}
                                        onIncreaseCb={() => {
                                            if (item.amount < 999) {
                                                setOderItems((pre) => {
                                                    const ud = pre.map((p) => {
                                                        if (p.id === item.id) {
                                                            const amount = p.amount + 1;
                                                            const dis = !!p?.discount ? p.discount : 0;
                                                            const price = Number(p.price);
                                                            const total = amount * (price - (price * dis) / 100);
                                                            console.log('t', total);

                                                            return { ...p, total_price: total, amount };
                                                        } else {
                                                            return p;
                                                        }
                                                    });

                                                    return ud;
                                                });
                                            }
                                        }}
                                        amountChange
                                        displayTotal={true}
                                        className={{
                                            wrapper: 'h-[60px]',
                                            left: 'size-[64px]',
                                            rigth: 'w-auto flex-1',
                                        }}
                                        key={`${item.prod_id}-${item.color?.id}`}
                                        data={{
                                            discount: item.discount,
                                            id: item.id,
                                            prod_id: item.prod_id,
                                            slug: item.slug,
                                            title: item.title,
                                            price: item.price,
                                            total_price: item.total_price,
                                            image: buildImageUrl(item.image!),
                                            color: item.color,
                                            amount: item.amount,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* <div className="flex w-full flex-1 justify-center">
                            <Button
                                onClick={() => setOpenModal(true)}
                                primary
                                className="mb-1 mt-auto h-10 w-28 rounded-[0] text-[16px]"
                            >
                                Update
                            </Button>
                        </div> */}
                    </div>
                </div>
            </section>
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
            <Modal keyid="order-detail" title={'Add Order'} isVisible={!!openModal} onClose={() => setOpenModal(false)}>
                <ModalOrderDetail
                    onSummit={handleSummit}
                    onClose={() => {
                        setOpenModal(false);
                    }}
                    total={oderItems.reduce((acc, item) => {
                        acc = !!item.total_price ? item.total_price + acc : acc;
                        return acc;
                    }, 0)}
                />
            </Modal>
        </div>
    );
}

export default Cart;
