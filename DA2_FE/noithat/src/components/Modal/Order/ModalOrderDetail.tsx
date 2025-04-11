import { useState } from 'react';
import { useSelector } from 'react-redux';
import Button from '~/components/Button/Button';
import { Master, Visa, Vnpay } from '~/components/Icons/payment-method';
import Input from '~/components/Input/Input';
import Message from '~/components/Message/Message';
import { RootState } from '~/redux/store';
import { cn } from '~/utils/cn';
import Modal from '../Modal';
import Map from '../Map/Map';
import { Location, Phone, UserIcon_1 } from '~/components/Icons';
import Loading from '~/components/Loading/Loading';

type Position = [number, number];

interface Props {
    total: number;
    onClose: () => void;
    onSummit: (data: {
        user: { id: Number | undefined; name: string; address: string; phone: number | string; coordinate: Position };
        paymentMethod: { id: number; type: string };
        voucherId?: number;
    }) => { text: string; type: 'Success' | 'Error' | 'Warring' } | undefined | any;
}

const testdata: { id: number; name: string; icon?: any; type: 'online' | 'offline' }[] = [
    { id: 1, name: 'Thanh toán khi nhận hàng', type: 'offline' },
    { id: 2, name: 'Master', icon: Vnpay, type: 'online' },
];

function ModalOrderDetail({ total, onClose = () => {}, onSummit = () => undefined }: Props) {
    const [openModal, setOpenModal] = useState(false);

    const [loading, setLoading] = useState(false);

    const user = useSelector((state: RootState) => state.user);
    // console.log(user);

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const [voucher, setVoucher] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');

    const [position, setPosition] = useState<Position>([15, 108]);

    const [method, setMethod] = useState<{ id: number; type: string }>(testdata[0]);

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    return (
        <div className="relative max-h-[500px] w-[500px] overflow-hidden p-2 px-6 pb-0 scroll-2">
            <Message isShow={show} data={{ text: message.text, type: message.type }} />

            <div className="text-base">
                <h3 className="!text-lg font-medium">
                    Thông tin thanh toán:
                    {/* <span className="text-[14px] font-[360] text-[#206cff]">Chỉnh sửa</span> */}
                </h3>

                <label className="flex">
                    <UserIcon_1 className="mr-1 size-[18px] shrink-0 text-[#ff6918]" />
                    <p>User name:</p>
                    <input
                        className="ml-2 flex-1 border-b border-transparent font-light outline-none hover:border-[#a1a1a1] focus:border-[#525252]"
                        onChange={(e) => {
                            setName(e.target.value);
                        }}
                        type="text"
                        value={!!name ? name : user.name}
                    />
                </label>
                <label className="flex">
                    <Phone className="mr-1 size-[18px] shrink-0 text-[#ff6918]" />
                    <p>Phone:</p>

                    <input
                        placeholder="Số điện thoại"
                        className="ml-2 flex-1 border-b border-transparent font-light outline-none hover:border-[#a1a1a1] focus:border-[#525252]"
                        onChange={(e) => {
                            setPhone(e.target.value);
                        }}
                        type="text"
                        value={!!phone ? phone : !!user.mobile ? user.mobile : ''}
                    />
                </label>
                <div onClick={() => setOpenModal(true)} className="flex">
                    <Location className="mr-1 size-[18px] shrink-0 text-[#ff6918]" />
                    <p>Address:</p>
                    <input
                        placeholder="Vị trí"
                        className="ml-2 flex-1 truncate border-b border-transparent font-light outline-none hover:border-[#a1a1a1] focus:border-[#525252]"
                        onChange={(e) => {}}
                        type="text"
                        value={address}
                        readOnly
                    />
                </div>
            </div>
            <hr className="my-4" />
            <div className="">
                <h3 className="text-lg text-black">Voucher</h3>
                <div className="flex">
                    <div className="flex-1">
                        <Input
                            value={voucher}
                            onChange={(e) => setVoucher(e.target.value)}
                            className={{
                                label: 'font-[350]',
                                input: 'w-full p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#c8c8c8] hover:outline hover:outline-1 hover:outline-[#9b9b9b] focus:outline focus:outline-2 focus:-outline-offset-1 focus:outline-[#818181]',
                            }}
                        />
                    </div>

                    <Button
                        onClick={() => {
                            setMessage({ text: 'mả giảm giá không đúng', type: 'Warring' });
                            handleShowMessage();
                        }}
                        className="ml-3 shrink-0 bg-[#333] !text-base font-[350]"
                    >
                        Áp dụng
                    </Button>
                </div>
            </div>
            <hr className="mb-4 mt-5" />
            <div>
                <h3 className="text-lg text-black">Phương thức thanh toán</h3>
                <div className="grid grid-cols-3 gap-2">
                    {testdata.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                onClick={() => setMethod({ id: item.id, type: item.type })}
                                className={cn(
                                    'flex items-center justify-center rounded-md border border-[#c8c8c8] px-2 text-center hover:border-[#9b9b9b]',
                                    { 'border-[#2a2a2a] outline outline-1': method?.id === item.id },
                                )}
                                key={item.id}
                            >
                                {!!Icon ? <Icon /> : item.name}
                            </div>
                        );
                    })}
                </div>
                {
                    // method.type === 'online' && <div>Hiện không khả dụng</div>
                }
            </div>
            <hr className="mb-2 mt-9" />
            <div className="mb-3 text-right">
                <h3 className="text-lg font-semibold text-black">
                    Đơn giá: <span className="font-[380]">{total}</span>
                </h3>
            </div>
            <div className="mb-2 flex min-h-[32px] justify-end">
                <div className="flex">
                    <Button
                        onClick={onClose}
                        className="!opacity-1 ml-3 min-h-[32px] bg-[#ff7b6d] text-[14px] hover:bg-[#f66555]"
                        primary
                    >
                        Hủy
                    </Button>
                    <div className="relative ml-3 overflow-hidden rounded-[6px]">
                        <Loading isLoading={loading}>
                            <Button
                                onClick={async () => {
                                    if (!!address && (!!phone || !!user.mobile)) {
                                        setLoading(true);
                                        const userData = {
                                            id: user.id,
                                            name: name || user.name,
                                            phone: phone || user.mobile,
                                            address,
                                            coordinate: position,
                                        };
                                        console.log(method.type);

                                        const msg = await onSummit({
                                            user: userData,
                                            paymentMethod: method,
                                            voucherId: voucher ? Number(voucher) : undefined,
                                        });

                                        if (!!msg) {
                                            setMessage(msg);
                                            handleShowMessage();
                                        }

                                        setLoading(false);
                                    } else {
                                        if (!address) {
                                            setMessage({ text: 'Thiếu địa chỉ', type: 'Warring' });
                                        } else {
                                            setMessage({ text: 'Thiếu số điện thoại', type: 'Warring' });
                                        }
                                        handleShowMessage();
                                    }
                                }}
                                className="!opacity-1 min-h-[32px] bg-[#6D9BFF] text-[14px] hover:bg-[#5087ff]"
                                primary
                            >
                                Xác nhận
                            </Button>
                        </Loading>
                    </div>
                </div>
            </div>
            <Modal keyid="Location" title={'Map'} isVisible={!!openModal} onClose={() => setOpenModal(false)}>
                <Map
                    coordinate={position}
                    getData={(coordinate, address) => {
                        setAddress(address);
                        setPosition(coordinate);
                        setOpenModal(false);
                    }}
                />
            </Modal>
        </div>
    );
}

export default ModalOrderDetail;
