import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import CategoryService from '~/admin/services/CategoryService';
import ColorService from '~/admin/services/ColorService';
import ProductService from '~/admin/services/ProductService';
import SpecService from '~/admin/services/SpecService';
import Button from '~/components/Button/Button';
import ProductCard from '~/components/Card/Prod/ProductCard';
import Checkbox from '~/components/Checkbox/Checkbox';
import Image from '~/components/Image';
import EditNameInput from '~/components/Input/EditNameInput';
import Input from '~/components/Input/Input';
import MyCkeditor from '~/components/Input/MyCkeditor';
import Textarea from '~/components/Input/Textarea';
import Message from '~/components/Message/Message';
import SelectBox from '~/components/Select/SelectBox';
import useMutationHook from '~/hooks/useMutationHook';
import Clound from '~/services/Clound';
import { cn } from '~/utils/cn';
import Modal from '../Modal';
import ModalColor from '../Color/ModalColor';
import Loading from '~/components/Loading/Loading';
import ModalCategory from '../Category/ModalCategory';

const fetchListCategory = async () => {
    return await CategoryService.getCategoryList();
};
const fetchListColor = async () => {
    return await ColorService.getColorList();
};

function ModalProduct() {
    const [openModalCategory, setOpenModalCategory] = useState(false);
    const [openModalColor, setOpenModalColor] = useState(false);

    const [name, setName] = useState('');
    const [tags, setTags] = useState('');
    const [price, setPrice] = useState<number | string>('');
    const [discount, setDiscount] = useState<number | string>('');
    const [quantity, setQuantity] = useState<{ [key: string | number]: string }>({});

    const [des, setDes] = useState('');
    const [shortdes, setShortdes] = useState('');
    const [image, setImage] = useState<{ preView?: string; url?: any; id?: string; idcl: number | undefined }>({
        preView: '',
        url: null,
        id: '',
        idcl: undefined,
    });

    const [spec, setSpec] = useState<
        {
            name: string;
            value: string;
        }[]
    >([{ name: '', value: '' }]);

    const [subimg, setsubimg] = useState<{ [key: string]: { url?: any; preView: string; id?: string }[] }>();

    const [searchCategory, setSearchCategory] = useState('');
    const [searchColors, setSearchColors] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedColors, setSelectedColors] = useState<number[]>([1]);

    const [errName, setErrName] = useState('');
    const [errPrice, setErrPrice] = useState('');
    const [errDis, setErrDis] = useState('');
    const [errQa, setErrQa] = useState('');
    const [errSpec, setErrSpec] = useState<{ [key: string | number]: string }>();

    const [isLoading, setIsLoading] = useState(false);

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const queries = useQueries({
        queries: [
            {
                queryKey: ['admin-get-list-categoty'],
                queryFn: fetchListCategory,
                refetchOnWindowFocus: false,
                staleTime: 10 * 60 * 1000,
                gcTime: 15 * 60 * 1000,
            },
            {
                queryKey: ['admin-get-list-color'],
                queryFn: fetchListColor,
                refetchOnWindowFocus: false,
                staleTime: 10 * 60 * 1000,
                gcTime: 15 * 60 * 1000,
            },
        ],
    });

    const { data: d_category } = queries[0];
    const { data: d_color } = queries[1];

    const handleAddItem = (id: number) => {
        setSelectedColors((pre) => {
            if (pre.includes(id)) {
                if (pre.length > 1) {
                    return pre.filter((i) => i !== id);
                } else {
                    return pre;
                }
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

    const queryClient = useQueryClient();
    const m_product = useMutationHook(
        async (mutationData: any) => {
            return await ProductService.createProduct(mutationData);
        },
        {
            onSuccess: async (data: any) => {
                if (data.success) {
                    await queryClient.invalidateQueries({ queryKey: ['admin-get-products'] });
                    setMessage({ type: 'Success', text: 'Create successfully' });
                } else {
                    setMessage({ type: 'Error', text: 'Create faild' });
                }
                handleShowMessage();
                setIsLoading(false);
            },
        },
    );

    const update_images = async (img: { url?: any; preView: string; id?: string }[], idCl: number) => {
        const idsImage = [];
        const sub: { url?: any; preView: string; id?: string }[] = [];
        const formData = new FormData();
        formData.append('upload_preset', 'da2-web');
        for (var i = 0; i < img?.length; i++) {
            if (img[i].url) {
                formData.append('file', img[i].url);
                const imageUpload = (await Clound.uploadImage(formData)).public_id;
                if (imageUpload) {
                    idsImage.push(imageUpload);
                    sub.push({ id: imageUpload, url: null, preView: img[i].preView! });
                }
            } else {
                if (img[i].id) {
                    idsImage.push(img[i].id);
                }
                sub.push(img[i]);
            }
        }

        setsubimg((pre) => {
            return { ...pre, [idCl]: sub };
        });

        return idsImage;
    };

    const prdColorData = async () => {
        const formData = new FormData();
        formData.append('upload_preset', 'da2-web');
        let ulImageUrl;

        if (image.url) {
            formData.append('file', image.url);
            const imageUpload = (await Clound.uploadImage(formData)).public_id;
            if (imageUpload) {
                setImage((prev) => ({ ...prev, id: imageUpload, url: null, preView: image.preView }));
                ulImageUrl = imageUpload;
            }
        } else {
            if (image.id) {
                ulImageUrl = image.id;
            }
        }

        const after = [];

        for (let i = 0; i < selectedColors.length; i++) {
            const img = subimg?.[selectedColors[i]] ?? [];
            const imgs = await update_images(img, selectedColors[i]);
            after.push({
                color_id: selectedColors[i],
                quantity: !!quantity[selectedColors[i]] ? quantity[selectedColors[i]] : '0',
                images: i === 0 ? [ulImageUrl, ...imgs] : imgs,
            });
        }

        return after;
    };

    const checkSpec = () => {
        let noName: { [key: string]: string } = {};
        let noValue: { [key: string]: string } = {};
        const sTrue: { name: string; value: string; unit?: string | undefined }[] = [];
        let next = true;
        spec.forEach((item, index) => {
            if (item.name == '' && item.value != '') {
                next = false;
                noName = { ...noName, [index]: 'Error name' };
            } else if (item.name != '' && item.value == '') {
                next = false;
                noValue = { ...noValue, [index]: 'Error value' };
            } else if (item.name != '' && item.value != '') {
                let [name, unit] = item.name.includes('/') ? item.name.split('/') : [item.name, undefined];
                if (!!name) {
                    sTrue.push({ name, unit, value: item.value });
                } else {
                    noName = { ...noName, [index]: 'Error name' };
                }
            }
        });
        setErrSpec({ ...noName, ...noValue });
        if (next) {
            return sTrue;
        } else {
            return false;
        }
    };

    const prdSpec = (spec: { name: string; value: string; unit?: string | undefined }[]) => {
        const after = [];

        for (let i = 0; i < spec.length; i++) {
            const { name, value, unit } = spec[i];
            after.push({
                name,
                value,
                unit,
            });
        }

        return after;
    };

    const te = async () => {
        const after = [];

        for (let i = 0; i < selectedColors.length; i++) {
            const img = subimg?.[selectedColors[i]] ?? [];
            after.push({
                color_id: selectedColors[i],
                quantity: !!quantity[selectedColors[i]] ? quantity[selectedColors[i]] : '0',
                images: i === 0 ? [image, ...img] : img,
            });
        }

        return after;
    };
    const handleUpdate = async () => {
        // console.log('sub', subimg);
        // console.log(selectedColors);

        if (name.trim().length > 0 && price.toString().trim().length > 0 && !!Number(price)) {
            setIsLoading(true);
            const ckspec = checkSpec();
            if (ckspec) {
                const newspc = prdSpec(ckspec);
                const prdCl = await prdColorData();
                const d: {
                    name: string;
                    description?: string;
                    short_des?: string;
                    price: number | string;
                    discount?: number | string;
                    tags?: string[];
                    category_id?: number | string;

                    products?: any[];
                    specs?: any[];
                } = {
                    name,
                    price: price,
                    products: prdCl,
                };

                if (!!discount) {
                    d['discount'] = discount;
                }

                if (shortdes) {
                    d['short_des'] = shortdes;
                }
                if (des) {
                    d['description'] = des;
                }
                if (tags) {
                    d['tags'] = tags.split(',');
                }
                if (selectedCategory) {
                    d['category_id'] = selectedCategory;
                }
                if (newspc.length > 0) {
                    d['specs'] = newspc;
                }
                m_product.mutate(d);
            }
        } else {
            if (name.trim().length <= 0) {
                setErrName('Name is empty');
            }
            if (price.toString().trim().length <= 0) {
                setErrPrice('Price is empty');
            }
            if (!Number(price)) {
                setErrPrice('Price must be a number');
            }
            setMessage({ type: 'Error', text: 'Update failed' });
            handleShowMessage();
        }
    };

    return (
        <div className="relative mt-[20px] flex h-[630px] w-[1200px] flex-1 overflow-hidden rounded-[6px]">
            <Message isShow={show} location="right" data={message} />

            <div className="relative flex-1 rounded-[6px] bg-white">
                <div className="absolute bottom-6 left-7 right-4 top-6 scroll-2">
                    <div className="flex w-full pl-1 pr-3">
                        <div className="w-full">
                            <Input
                                tabIndex={1}
                                error={errName}
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setErrName('');
                                }}
                                className={{
                                    label: 'font-[350]',
                                    input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                }}
                                label="Product name"
                                placeholder="Product name"
                            />
                        </div>
                        <div className="ml-4 w-full">
                            <Input
                                tabIndex={1}
                                value={tags}
                                onChange={(e) => {
                                    setTags(e.target.value);
                                }}
                                className={{
                                    label: 'font-[350]',
                                    input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                }}
                                label="Tags"
                                placeholder="#Tags"
                            />
                        </div>
                    </div>
                    <div className="mt-[15px] grid grid-cols-4 gap-x-4 pl-1 pr-3">
                        <div className="w-full">
                            {/* <label> */}
                            <SelectBox
                                label="Category"
                                value={d_category?.data?.find((c: any) => c.id === selectedCategory)?.title}
                                className={{
                                    label: 'font-[350]',
                                    box: cn(
                                        'mt-[4px] h-auto w-full rounded-lg bg-white p-[13px_13px_13px_20px] font-light text-black outline-none !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        'hover:outline hover:outline-1 hover:outline-[#4285F4]',
                                    ),
                                    value: 'text-base font-light',
                                }}
                                list_item={() => {
                                    return (
                                        <div>
                                            <div className="sticky top-0 w-full bg-white pb-2">
                                                <div className="mx-[15px] flex h-8 w-[200px] items-center rounded-full bg-[#E4E4E4] pl-[16px] pr-[14px]">
                                                    <input
                                                        value={searchCategory}
                                                        onChange={(e) => {
                                                            setSearchCategory(e.target.value);
                                                        }}
                                                        className="h-full flex-1 bg-transparent text-sm font-[350] outline-none"
                                                        type="text"
                                                    />
                                                </div>
                                            </div>
                                            {d_category?.data?.map((item: any) => {
                                                if (searchCategory) {
                                                    if (item.title.includes(searchCategory)) {
                                                        return (
                                                            <div
                                                                onClick={() => {
                                                                    setSelectedCategory(item.id);
                                                                }}
                                                                key={item.id}
                                                                className="w-[230px] p-3 hover:bg-slate-400 hover:text-white"
                                                            >
                                                                {item.title}
                                                            </div>
                                                        );
                                                    }
                                                } else {
                                                    return (
                                                        <div
                                                            onClick={() => {
                                                                setSelectedCategory(item.id);
                                                            }}
                                                            key={item.id}
                                                            className="w-[230px] p-3 hover:bg-slate-400 hover:text-white"
                                                        >
                                                            {item.title}
                                                        </div>
                                                    );
                                                }
                                            })}
                                            <div className="sticky bottom-0 flex w-full items-center justify-center bg-white pt-2">
                                                <Button primary onClick={() => setOpenModalCategory(true)}>
                                                    Create
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                            {/* </label> */}
                        </div>
                        <div className="w-full">
                            <Input
                                tabIndex={1}
                                error={errPrice}
                                value={price + ''}
                                onChange={(e) => {
                                    if (Number(e.target.value) >= 0) {
                                        setPrice(e.target.value);
                                        setErrPrice('');
                                    }
                                }}
                                className={{
                                    label: 'font-[350]',
                                    input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                }}
                                label="Price"
                                placeholder="100d"
                            />
                        </div>
                        <div className="w-full">
                            <Input
                                tabIndex={1}
                                value={!!discount ? discount : '0'}
                                onChange={(e) => {
                                    if (Number(e.target.value) >= 0 && Number(e.target.value) <= 99.99) {
                                        setDiscount(e.target.value);
                                        setErrDis('');
                                    }
                                }}
                                className={{
                                    label: 'font-[350]',
                                    input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                }}
                                label="Discount"
                                placeholder="100%"
                            />
                        </div>
                        <div className="w-full">
                            <SelectBox
                                label="Colors"
                                value={d_color?.data
                                    ?.filter((c: any) => selectedColors.includes(c.id))
                                    .map((c: any) => c.name)
                                    .join(', ')}
                                className={{
                                    label: 'font-[350]',
                                    box: cn(
                                        'mt-[4px] h-auto w-full rounded-lg bg-white p-[13px_13px_13px_20px] text-base font-light text-black outline-none !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        'hover:outline hover:outline-1 hover:outline-[#4285F4]',
                                    ),
                                    value: 'font-light',
                                }}
                                list_item={() => {
                                    return (
                                        <div>
                                            <div className="sticky top-0 w-full bg-white pb-2">
                                                <div className="mx-[15px] flex h-8 w-[200px] items-center rounded-full bg-[#E4E4E4] pl-[16px] pr-[14px]">
                                                    <input
                                                        value={searchColors}
                                                        onChange={(e) => {
                                                            setSearchColors(e.target.value);
                                                        }}
                                                        className="h-full flex-1 bg-transparent text-sm font-[350] outline-none"
                                                        type="text"
                                                    />
                                                </div>
                                            </div>
                                            {d_color?.data?.map((item: any) => {
                                                if (searchColors) {
                                                    if (item.name.includes(searchColors)) {
                                                        return (
                                                            <Checkbox
                                                                key={item.id}
                                                                isCheck={selectedColors.includes(item.id)}
                                                                onClick={() => {
                                                                    handleAddItem(item.id);
                                                                }}
                                                                className={{
                                                                    box: 'size-[12px]',
                                                                    label: 'w-[230px] cursor-pointer px-3 py-2 hover:bg-slate-400 hover:text-white',
                                                                }}
                                                                label={
                                                                    <div className="flex items-center">
                                                                        <div
                                                                            style={{ background: item.hex }}
                                                                            className="mr-2 size-3 rounded-full"
                                                                        ></div>
                                                                        {item.name}
                                                                    </div>
                                                                }
                                                            />
                                                        );
                                                    }
                                                } else {
                                                    return (
                                                        <Checkbox
                                                            key={item.id}
                                                            isCheck={selectedColors.includes(item.id)}
                                                            onClick={() => {
                                                                handleAddItem(item.id);
                                                            }}
                                                            className={{
                                                                box: 'size-[12px]',
                                                                label: 'w-[230px] cursor-pointer px-3 py-2 hover:bg-slate-400 hover:text-white',
                                                            }}
                                                            label={
                                                                <div className="flex items-center">
                                                                    <div
                                                                        style={{ background: item.hex }}
                                                                        className="mr-2 size-3 rounded-full"
                                                                    ></div>
                                                                    {item.name}
                                                                </div>
                                                            }
                                                        />
                                                    );
                                                }
                                            })}
                                            <div className="sticky bottom-0 flex w-full items-center justify-center bg-white pt-2">
                                                <Button onClick={() => setOpenModalColor(true)} primary>
                                                    Create
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                        </div>
                    </div>

                    <div className="mt-[15px] pl-1 pr-3">
                        <div className="my-[8px] mt-[25px] flex items-center">
                            <h3 className="text-xl">Thumbnail</h3>
                            {d_color?.data && (
                                <div
                                    style={{
                                        background: (
                                            d_color?.data.find((d: any) => d.id === selectedColors[0]) ??
                                            d_color?.data?.[0]
                                        ).hex,
                                    }}
                                    className="ml-2 size-[11px] rounded-full bg-red-200"
                                ></div>
                            )}
                        </div>
                        <Input
                            tabIndex={1}
                            value={!!quantity?.[selectedColors[0]] ? quantity?.[selectedColors[0]] : '0'}
                            error={errQa}
                            onChange={(e) => {
                                if (Number(e.target.value) >= 0) {
                                    setQuantity({ ...quantity, [selectedColors[0]]: e.target.value });
                                    setErrQa('');
                                }
                            }}
                            className={{
                                label: 'font-[350]',
                                input: 'mb-2 mt-[4px] w-[200px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                            }}
                            label="Quantity"
                            placeholder="100"
                        />
                        <div className="flex">
                            <div className="group flex size-[150px] min-w-[150px] overflow-hidden rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25">
                                <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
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
                                                    idcl: selectedColors[0],
                                                    preView: URL.createObjectURL(file),
                                                    url: file,
                                                    id: '',
                                                });
                                            }
                                        }}
                                    />
                                </label>
                            </div>
                            <div className="ml-4 flex h-[150px] min-w-[150px] items-center !overflow-x-scroll rounded-[6px] border border-[#c6c6c6] scroll-2 *:mr-3">
                                <div className="group ml-3 flex size-[130px] min-w-[130px] rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25">
                                    <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
                                        <p className="">Image</p>
                                        <input
                                            type="file"
                                            multiple
                                            hidden
                                            onChange={(e) => {
                                                if (e.target.files?.[0]) {
                                                    let l_img = [];
                                                    for (const file of e.target.files) {
                                                        l_img.push({
                                                            preView: URL.createObjectURL(file),
                                                            url: file,
                                                            id: '',
                                                        });
                                                    }

                                                    const sb = !!subimg?.[selectedColors[0] + '']
                                                        ? subimg?.[selectedColors[0] + '']
                                                        : [];

                                                    setsubimg({
                                                        ...subimg,
                                                        [selectedColors[0] + '']: [...sb, ...l_img],
                                                    });

                                                    // const file = e.target.files[0];
                                                    // const sb = !!subimg?.[selectedColors[0] + '']
                                                    //     ? subimg?.[selectedColors[0] + '']
                                                    //     : [];
                                                    // console.log(selectedColors[0]);

                                                    // setsubimg({
                                                    //     ...subimg,
                                                    //     [selectedColors[0] + '']: [
                                                    //         ...sb,
                                                    //         {
                                                    //             preView: URL.createObjectURL(file),
                                                    //             url: file,
                                                    //             id: '',
                                                    //         },
                                                    //     ],
                                                    // });
                                                }
                                            }}
                                        />
                                        <p className="mt-2 text-[12.25px]">Tải ảnh lên</p>
                                    </label>
                                </div>
                                {subimg?.[selectedColors[0] + '']?.map((item, key) => {
                                    return (
                                        <div
                                            key={key}
                                            className="group relative ml-3 flex size-[130px] min-w-[130px] overflow-hidden rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25"
                                        >
                                            <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
                                                {!!item.preView ? (
                                                    <div className="group relative h-full w-full">
                                                        <Image className="" src={item.preView} />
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
                                                            setsubimg({
                                                                ...subimg,
                                                                [selectedColors[0] + '']: subimg?.[
                                                                    selectedColors[0] + ''
                                                                ]!.map((old) =>
                                                                    old.preView === item.preView
                                                                        ? {
                                                                              preView: URL.createObjectURL(file),
                                                                              url: file,
                                                                              id: '',
                                                                          }
                                                                        : old,
                                                                ),
                                                            });
                                                        }
                                                    }}
                                                />
                                            </label>
                                            <button
                                                onClick={() => {
                                                    setsubimg((pre) => {
                                                        return {
                                                            ...pre,
                                                            [selectedColors[0] + '']: pre?.[
                                                                selectedColors[0] + ''
                                                            ].filter((img) => img.preView !== item.preView)!,
                                                        };
                                                    });
                                                }}
                                                className="absolute right-0 top-0 rounded-[6px] px-2 py-1 hover:bg-red-200"
                                            >
                                                x
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    {selectedColors.slice(1).length > 0 && (
                        <div className="mt-[15px] pl-1 pr-3">
                            <h3 className="my-[8px] mt-[25px] text-xl">Variant</h3>

                            {selectedColors.slice(1).map((cl) => {
                                return (
                                    <div key={cl}>
                                        {d_color?.data && (
                                            <div
                                                style={{
                                                    background: (
                                                        d_color?.data.find((d: any) => d.id === cl) ??
                                                        d_color?.data?.[0]
                                                    ).hex,
                                                }}
                                                className="mb-1 mt-[12px] size-[11px]"
                                            ></div>
                                        )}
                                        <Input
                                            tabIndex={1}
                                            value={!!quantity?.[cl] ? quantity[cl] : '0'}
                                            error={errQa}
                                            onChange={(e) => {
                                                if (Number(e.target.value) >= 0) {
                                                    setQuantity({ ...quantity, [cl]: e.target.value });
                                                    setErrQa('');
                                                }
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mb-2 mt-[4px] w-[200px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Quantity"
                                            placeholder="100"
                                        />
                                        <div className="flex">
                                            <div className="flex h-[150px] min-w-[150px] items-center !overflow-x-scroll rounded-[6px] border border-[#c6c6c6] scroll-2 *:mr-3">
                                                <div className="group ml-3 flex size-[130px] min-w-[130px] rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25">
                                                    <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
                                                        <p className="">Image</p>
                                                        <input
                                                            type="file"
                                                            hidden
                                                            multiple
                                                            onChange={(e) => {
                                                                if (e.target.files?.[0]) {
                                                                    let l_img = [];
                                                                    for (const file of e.target.files) {
                                                                        l_img.push({
                                                                            preView: URL.createObjectURL(file),
                                                                            url: file,
                                                                            id: '',
                                                                        });
                                                                    }

                                                                    const pre = subimg?.[cl + ''] ?? [];

                                                                    setsubimg({
                                                                        ...subimg,
                                                                        [cl + '']: [...pre, ...l_img],
                                                                    });
                                                                }
                                                            }}
                                                        />
                                                        <p className="mt-2 text-[12.25px]">Tải ảnh lên</p>
                                                    </label>
                                                </div>
                                                {subimg?.[cl + ''] &&
                                                    subimg?.[cl + ''].map((item, key) => {
                                                        return (
                                                            <div
                                                                key={key}
                                                                className="group relative ml-3 flex size-[130px] min-w-[130px] overflow-hidden rounded-[6px] border border-dashed border-[#2876FC] hover:bg-black hover:bg-opacity-25"
                                                            >
                                                                <label className="flex w-full flex-col items-center justify-center group-hover:text-white">
                                                                    {!!item.preView ? (
                                                                        <div className="group relative h-full w-full">
                                                                            <Image className="" src={item.preView} />
                                                                            <div className="absolute bottom-0 left-0 right-0 top-0 hidden items-center justify-center group-hover:flex group-hover:bg-black group-hover:bg-opacity-45 group-hover:backdrop-blur-[1px]">
                                                                                <p>Change</p>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <>
                                                                            <p className="">Image</p>
                                                                            <p className="mt-2 text-[12.25px]">
                                                                                Tải ảnh lên
                                                                            </p>
                                                                        </>
                                                                    )}
                                                                    <input
                                                                        type="file"
                                                                        hidden
                                                                        onChange={(e) => {
                                                                            if (e.target.files?.[0]) {
                                                                                const file = e.target.files[0];
                                                                                setsubimg({
                                                                                    ...subimg,
                                                                                    [cl + '']: subimg?.[cl + '']!.map(
                                                                                        (old) =>
                                                                                            old.preView === item.preView
                                                                                                ? {
                                                                                                      preView:
                                                                                                          URL.createObjectURL(
                                                                                                              file,
                                                                                                          ),
                                                                                                      url: file,
                                                                                                      id: '',
                                                                                                  }
                                                                                                : old,
                                                                                    ),
                                                                                });
                                                                            }
                                                                        }}
                                                                    />
                                                                </label>
                                                                <button
                                                                    onClick={() => {
                                                                        setsubimg((pre) => {
                                                                            return {
                                                                                ...pre,
                                                                                [cl + '']: pre?.[cl + ''].filter(
                                                                                    (img) =>
                                                                                        img.preView !== item.preView,
                                                                                )!,
                                                                            };
                                                                        });
                                                                    }}
                                                                    className="absolute right-0 top-0 rounded-[6px] px-2 py-1 hover:bg-red-200"
                                                                >
                                                                    x
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    <div className="mt-[15px] pl-1 pr-3">
                        <div className="mb-1 mt-[25px] flex items-center">
                            <h3 className="text-xl">Specifications</h3>
                            <button
                                className="ml-3 rounded-full bg-[#6D9BFF] px-[5px] pb-[1px] text-[20px] text-white hover:bg-[#5087ff]"
                                onClick={() => {
                                    setSpec((pre) => [...pre, { name: '', value: '' }]);
                                }}
                            >
                                +
                            </button>
                        </div>
                        <div className="grid grid-cols-4 gap-x-4 gap-y-4 pl-1 pr-3">
                            {spec.map((s, index) => {
                                return (
                                    <div key={index} className="w-full">
                                        <EditNameInput
                                            error={errSpec?.[index]}
                                            placeholderLabel="name/unit"
                                            valueLabel={s.name}
                                            onChangeLabel={(e) => {
                                                setSpec((prevData) => {
                                                    const updatedData = [...prevData];
                                                    updatedData[index] = {
                                                        ...updatedData[index],
                                                        name: e.target.value,
                                                    };
                                                    return updatedData;
                                                });
                                                setErrSpec({ ...errSpec, [index]: '' });
                                            }}
                                            value={s.value}
                                            onChange={(e) => {
                                                setSpec((prevData) => {
                                                    const updatedData = [...prevData];
                                                    updatedData[index] = {
                                                        ...updatedData[index],
                                                        value: e.target.value,
                                                    };
                                                    return updatedData;
                                                });
                                                setErrSpec({ ...errSpec, [index]: '' });
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_13px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                        />
                                        {/* <Input
                                            tabIndex={1}
                                            error={errHeight}
                                            value={!!spec.height ? spec.height : ''}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, height: e.target.value };
                                                });
                                                setErrHeight('');
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Height"
                                            placeholder="100cm"
                                        /> */}
                                    </div>
                                );
                            })}
                            {/* <div className="w-full"> */}
                            {/* <EditNameInput
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                        /> */}
                            {/* <Input
                                            tabIndex={1}
                                            error={errHeight}
                                            value={!!spec.height ? spec.height : ''}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, height: e.target.value };
                                                });
                                                setErrHeight('');
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Height"
                                            placeholder="100cm"
                                        /> */}
                            {/* </div> */}
                        </div>
                        {/*  */}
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
                                    rows={5}
                                    maxLength={1200}
                                />
                            </div>
                        </div>
                        {/*  */}
                        <div className="mt-[15px] w-full pb-1 pl-1 pr-3">
                            <h1 className="text-lg font-[350] text-black">Description</h1>
                            <div className="mt-[4px] w-full">
                                <MyCkeditor
                                    openImage
                                    height="500px"
                                    data={des}
                                    onChange={(data) => {
                                        setDes(data);
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="ml-[16.5px] flex flex-col rounded-[6px] bg-white p-6">
                <p className="mb-[4px] text-xl font-medium">Preview</p>
                <ProductCard
                    data={{
                        title: name,
                        price: !!price ? price : '',
                        discount: discount,
                        sold: '100đ',
                        // colors: d_color?.data.filter((color: any) => selectedColors.includes(color.id)),
                        colors:
                            d_color?.data &&
                            selectedColors.map((co, i) => {
                                const a = d_color?.data.find((c: any) => {
                                    return c.id === co;
                                });
                                return { ...a, default: i === 0 };

                                // console.log('a', d_color?.data, a);

                                // return { id: i, hex: '#444' };
                            }),
                        image: image?.preView!,
                    }}
                    className="h-[328px] w-[223px]"
                />
                <div className="flex flex-1">
                    <div className="relative mx-auto mt-auto rounded-none">
                        <Loading isLoading={isLoading}>
                            <Button onClick={handleUpdate} primary className="rounded-none">
                                Create
                            </Button>
                        </Loading>
                    </div>
                </div>
            </div>
            <Modal
                keyid="color"
                title={'Add Category'}
                isVisible={openModalColor}
                onClose={() => setOpenModalColor(false)}
            >
                <ModalColor />
            </Modal>

            <Modal
                keyid="category-create-cprd"
                title={'Add Category'}
                isVisible={openModalCategory}
                onClose={() => setOpenModalCategory(false)}
            >
                <ModalCategory
                    callback={() => {
                        setOpenModalCategory(false);
                    }}
                />
            </Modal>
        </div>
    );
}

export default ModalProduct;
