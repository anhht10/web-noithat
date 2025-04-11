import { useQuery, useQueryClient } from '@tanstack/react-query';
import Tippy from '@tippyjs/react';
import { useState } from 'react';
import ProductService from '~/admin/services/ProductService';
import Checkbox from '~/components/Checkbox/Checkbox';
import Image from '~/components/Image';
import config from '~/config';
import useDebounce from '~/hooks/useDebounce';
import { buildImageUrl, formatCurrency, formatNumber } from '~/utils/function';
import Table from '../../Table';
import Input from '~/components/Input/Input';
import ArrowRight from '~/components/Icons/ArrowRight';
import ArrowLeft from '~/components/Icons/ArrowLeft';
import Button from '~/components/Button/Button';
import ArrowStart from '~/components/Icons/ArrowStart';
import ArrowEnd from '~/components/Icons/ArrowEnd';
import Textarea from '~/components/Input/Textarea';
import Clound from '~/services/Clound';
import useMutationHook from '~/hooks/useMutationHook';
import RoomService from '~/admin/services/RoomService';
import Message from '~/components/Message/Message';
import Loading from '~/components/Loading/Loading';

const fetchListProducts = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await ProductService.getProductList(params);
};
function AddNewRoom() {
    const [image, setImage] = useState<{ preView?: string; url?: any; id?: string }>({
        preView: '',
        url: null,
        id: '',
    });

    const [icon, setIcon] = useState<{ preView?: string; url?: any; id?: string }>({
        preView: '',
        url: null,
        id: '',
    });
    const [shortdes, setShortdes] = useState('');
    const [checkedList, setCheckedList] = useState<number[]>([]);
    const [limit, setlimit] = useState(10);
    const [name, setName] = useState('');
    const [errName, setErrName] = useState('');

    const [page, setPage] = useState(1);
    const pageDebounce = useDebounce(page, 150);

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});
    const [loading, setLoading] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-products', { page: pageDebounce, limit: limit }],
        queryFn: fetchListProducts,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const handleAddItem = (id: number) => {
        setCheckedList((pre) => {
            if (pre.includes(id)) {
                return pre.filter((i) => i !== id);
            } else {
                return [...pre, id];
            }
        });
    };

    const queryClient = useQueryClient();
    const mutation = useMutationHook(async (data: any) => RoomService.createRoom(data), {
        onSuccess: async (data: any) => {
            if (data?.success) {
                await queryClient.invalidateQueries({ queryKey: ['get-rooms-list'] });
                setMessage({ type: 'Success', text: 'Create successfully' });
            } else {
                setMessage({ type: 'Error', text: 'Create faild' });
            }
            handleShowMessage();
            setLoading(false);
        },
    });

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleSubmit = async () => {
        if (name.trim().length > 0) {
            setLoading(true);
            const formData = new FormData();
            formData.append('upload_preset', 'da2-web');
            let urlIconUrl;
            let extension;
            let urlImageUrl;

            if (image.url) {
                formData.append('file', image.url);
                const imageUpload = (await Clound.uploadImage(formData)).public_id;
                if (imageUpload) {
                    setImage((prev) => ({ id: imageUpload, url: null, preView: image.preView }));
                    urlImageUrl = imageUpload;
                }
            }

            if (icon.url) {
                formData.append('file', icon.url);
                const imageUpload = (await Clound.uploadImage(formData)).public_id;
                if (imageUpload) {
                    extension = icon.url.name.split('.').pop().toLowerCase();
                    setIcon((prev) => ({ id: imageUpload, url: null, preView: icon.preView }));
                    urlIconUrl = imageUpload;
                }
            }

            const dt: any = {
                name: name,
            };

            if (!!urlIconUrl) {
                dt['icon'] = `${urlIconUrl}.${extension}`;
            }

            if (!!urlImageUrl) {
                dt['image'] = urlImageUrl;
            }

            if (shortdes) {
                dt['desctiption'] = shortdes;
            }

            if (checkedList.length > 0) {
                dt['productIds'] = checkedList;
            }

            mutation.mutate(dt);
        }
    };

    const renderTable = () => {
        const col = [
            <div className="flex *:mr-[13px]">
                <Checkbox
                    className={{ label: '!mr-[6px] px-[8px]', box: 'size-[12px]' }}
                    onClick={() => {
                        if (checkedList.length === data?.data?.length) {
                            setCheckedList([]);
                        } else {
                            setCheckedList([]);

                            data.data.forEach((item: any) => {
                                setCheckedList((pre) => [...pre, item.id]);
                            });
                        }
                    }}
                    isCheck={checkedList.length === data?.data?.length}
                />
                <p className="min-w-[15px]">#</p>
                <p className="min-w-[15px]">Id</p>
                <p>Name</p>
            </div>,
            'Price',
            'Quantity',
        ];

        let rows: any = [{ data: [] }];
        if (data && data.success) {
            let i = data.meta?.from - 1;
            rows = data.data.map((item: any) => {
                return {
                    data: [
                        <div className="flex items-center *:mr-[13px]">
                            <Checkbox
                                className={{ label: '!mr-[6px] h-[30px] px-[8px]', box: 'size-[12px]' }}
                                isCheck={checkedList.includes(item.id)}
                            />
                            <p className="min-w-[15px]">{++i}</p>
                            <p className="min-w-[15px]">{item.id}</p>
                            <div className="flex items-center gap-x-2">
                                <Image
                                    className="size-14 flex-shrink-0 rounded-[5px]"
                                    src={buildImageUrl(item?.product_colors?.[0]?.images?.[0])}
                                />
                                <Tippy content={item.name}>
                                    <p className="line-clamp-2 truncate text-wrap">{item.name}</p>
                                </Tippy>
                                {/* {item.name} */}
                            </div>
                        </div>,
                        <div className="max-w-[200px] truncate">{formatCurrency(item.price)}</div>,
                        item.quantity,
                    ],
                    action: (e: any) => {
                        handleAddItem(item.id);
                    },
                };
            });
        }
        return <Table col={col} rows={rows} className="table-products-room-modal" />;
    };

    return (
        <div className="relative flex w-[1000px] overflow-hidden">
            <Message isShow={show} location="right" data={message} />
            <div className="flex h-[600px] w-[400px] flex-col px-4">
                <div className="flex-1 scroll-2">
                    <div className="w-full">
                        <Input
                            tabIndex={1}
                            error={errName}
                            value={name + ''}
                            onChange={(e) => {
                                setName(e.target.value);
                                setErrName('');
                            }}
                            className={{
                                label: 'font-[350]',
                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                            }}
                            label="Title"
                            placeholder="Phòng A"
                        />
                    </div>

                    <div className="mt-4 flex">
                        <div className="group flex size-[150px] min-w-[150px] overflow-hidden rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25">
                            <label className="flex w-full flex-col items-center justify-center !bg-black/85 text-white backdrop-blur-sm group-hover:text-white">
                                {!!image.preView ? (
                                    <div className="group relative h-full w-full">
                                        <Image className="" src={image.preView} />
                                        <div className="absolute bottom-0 left-0 right-0 top-0 hidden items-center justify-center group-hover:flex group-hover:bg-black group-hover:bg-opacity-45 group-hover:backdrop-blur-[1px]">
                                            <p>Change</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <p className="">Image</p>
                                        <p className="mt-2 text-[12.25px]">Tải ảnh lên</p>
                                    </>
                                )}
                                <input
                                    type="file"
                                    hidden
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                            const file = e.target.files[0];
                                            setImage({
                                                preView: URL.createObjectURL(file),
                                                url: file,
                                                id: '',
                                            });
                                        }
                                    }}
                                />
                            </label>
                        </div>
                        <div className="group ml-3 flex size-[80px] min-w-[80px] overflow-hidden rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25">
                            <label className="flex w-full flex-col items-center justify-center !bg-black/85 text-white backdrop-blur-sm group-hover:text-white">
                                {!!icon.preView ? (
                                    <div className="group relative h-full w-full">
                                        <Image className="" src={icon.preView} />
                                        <div className="absolute bottom-0 left-0 right-0 top-0 hidden items-center justify-center group-hover:flex group-hover:bg-black group-hover:bg-opacity-45 group-hover:backdrop-blur-[1px]">
                                            <p>Change</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <p className="">Icon</p>
                                        <p className="mt-2 text-[12.25px]">Tải ảnh lên</p>
                                    </>
                                )}
                                <input
                                    type="file"
                                    hidden
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                            const file = e.target.files[0];
                                            setIcon({
                                                preView: URL.createObjectURL(file),
                                                url: file,
                                                id: '',
                                            });
                                        }
                                    }}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="mt-[15px] w-full pb-1 pl-1 pr-3">
                        <div className="w-full">
                            <Textarea
                                tabIndex={1}
                                value={!!shortdes ? shortdes : ''}
                                onChange={(e) => {
                                    setShortdes(e.target.value);
                                }}
                                className={{
                                    label: 'font-[350]',
                                    input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                }}
                                label="Short desctiprion"
                                placeholder="Description"
                                rows={9}
                                maxLength={1200}
                            />
                        </div>
                    </div>
                </div>
                <div className="relative mt-2 border-t">
                    <Loading className="rounded-[6px] backdrop-blur-[0.8px]" isLoading={loading}>
                        <Button
                            onClick={handleSubmit}
                            className="w-full border-t bg-blue-400 px-4 py-[10px] hover:bg-blue-600"
                            primary
                            disabled={!name.trim()}
                        >
                            Create
                        </Button>
                    </Loading>
                </div>
            </div>
            <div className="relative ml-1 flex h-[600px] flex-1 flex-col !overflow-x-auto border">
                <div className="h-full scroll-2">{renderTable()}</div>
                <div className="bottom-0 left-0 right-0 flex h-11 items-center justify-end border-t-[1px] bg-white">
                    <p className="w-[85px]">
                        <span>{data?.meta.current_page}</span> - <span>{data?.meta.to}</span>
                        <i> / </i>
                        <span>{data?.meta.total}</span>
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
                            if (pageDebounce < data?.meta.last_page) {
                                setPage((pre) => pre + 1);
                            }
                        }}
                        disabled={pageDebounce >= data?.meta.last_page}
                        className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                    >
                        <ArrowRight className="h-3" />
                    </Button>
                    <Button
                        onClick={() => {
                            if (pageDebounce < data?.meta.last_page) {
                                setPage(data?.meta.last_page);
                            }
                        }}
                        disabled={pageDebounce >= data?.meta.last_page}
                        className="mx-1 !bg-transparent px-1 py-[5.6px] text-black"
                    >
                        <ArrowEnd className="h-3" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default AddNewRoom;
