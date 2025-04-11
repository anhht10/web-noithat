import { useQueries, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ModalCategory from '~/admin/components/Modal/Category/ModalCategory';
import Modal from '~/admin/components/Modal/Modal';
import CategoryService from '~/admin/services/CategoryService';
import ColorService from '~/admin/services/ColorService';
import ProductService from '~/admin/services/ProductService';
import ReviewService from '~/admin/services/ReviewService';
import SpecService from '~/admin/services/SpecService';
import Button from '~/components/Button/Button';
import ProductCard from '~/components/Card/Prod/ProductCard';
import Checkbox from '~/components/Checkbox/Checkbox';
import InputComment from '~/components/Comment/InputComment';
import Item from '~/components/Comment/Item';
import ArrowRight from '~/components/Icons/ArrowRight';
import Image from '~/components/Image';
import Input from '~/components/Input/Input';
import MyCkeditor from '~/components/Input/MyCkeditor';
import Textarea from '~/components/Input/Textarea';
import Message from '~/components/Message/Message';
import SelectBox from '~/components/Select/SelectBox';
import useMutationHook from '~/hooks/useMutationHook';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import Clound from '~/services/Clound';
import { cn } from '~/utils/cn';
import { buildImageUrl } from '~/utils/function';

const fetchProductDetail = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await ProductService.getProduct(params.slug);
};
const fetchListCategory = async () => {
    return await CategoryService.getCategoryList();
};
const fetchListColor = async () => {
    return await ColorService.getColorList();
};
const fetchListReview = async ({ queryKey }: any) => {
    const { id, params } = queryKey[1];

    return await ReviewService.getReviewByProduct(id, params);
};

function ProductDetailTest() {
    const user = useAppSelector((state: RootState) => state.user);

    const { slug } = useParams();

    const [openModalCategory, setOpenModalCategory] = useState(false);

    const [name, setName] = useState('');
    const [tags, setTags] = useState('');
    const [price, setPrice] = useState<number | string>('');
    const [discount, setDiscount] = useState<number | string>('');
    const [quantity, setQuantity] = useState<number | string>('');
    const [des, setDes] = useState('');
    const [shortdes, setShortdes] = useState('');
    const [image, setImage] = useState<{ preView?: string; url?: any; id?: string }>({
        preView: '',
        url: null,
        id: '',
    });
    const [spec, setSpec] = useState<{
        height?: number | string;
        length?: number | string;
        width?: number | string;
        weight?: number | string;
        design?: string;
        material?: string;
        feature?: string;
    }>({
        height: '',
        length: '',
        width: '',
        weight: '',
        design: '',
        material: '',
        feature: '',
    });

    const [txtComment, setTxtComment] = useState('');

    const [subimg, setsubimg] = useState<{ url?: any; preView: string; id?: string }[]>([]);

    const [searchCategory, setSearchCategory] = useState('');
    const [searchColors, setSearchColors] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedColors, setSelectedColors] = useState<number[]>([]);

    const [errName, setErrName] = useState('');
    const [errPrice, setErrPrice] = useState('');
    const [errDis, setErrDis] = useState('');
    const [errQa, setErrQa] = useState('');
    const [errHeight, setErrHeight] = useState('');
    const [errLength, setErrLength] = useState('');
    const [errWeight, setErrWeight] = useState('');
    const [errWidth, setErrWidth] = useState('');

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const [page, setPage] = useState<1 | 2>(1);

    const queries = useQueries({
        queries: [
            {
                queryKey: ['admin-get-product-detail', { slug }],
                queryFn: fetchProductDetail,
                refetchOnWindowFocus: false,
                enabled: !!slug && page === 1,
                staleTime: 10 * 60 * 1000,
                gcTime: 15 * 60 * 1000,
            },
            {
                queryKey: ['admin-get-list-categoty'],
                queryFn: fetchListCategory,
                refetchOnWindowFocus: false,
                enabled: page === 1,
                staleTime: 10 * 60 * 1000,
                gcTime: 15 * 60 * 1000,
            },
            {
                queryKey: ['admin-get-list-color'],
                queryFn: fetchListColor,
                refetchOnWindowFocus: false,
                enabled: page === 1,
                staleTime: 10 * 60 * 1000,
                gcTime: 15 * 60 * 1000,
            },
        ],
    });

    const { data: d_product, isLoading: l_product } = queries[0];
    const { data: d_category } = queries[1];
    const { data: d_color } = queries[2];

    const { data: d_review, isLoading: r_loading } = useQuery({
        queryKey: ['admin-get-list-review', { id: d_product?.data.id, params: { page: 1 } }],
        queryFn: fetchListReview,
        refetchOnWindowFocus: false,
        enabled: page === 1 && !!d_product?.success,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    useEffect(() => {
        if (d_product?.success) {
            const data = d_product?.data;
            setName(data?.name);
            setDes(data?.description);
            setShortdes(data?.short_des);
            setTags(data?.tags?.join(','));
            setSelectedCategory(data?.category_id);
            setPrice(data?.price);
            setDiscount(data?.discount);
            setQuantity(data?.quantity);
            setName(data?.name);
            setImage((pre) => {
                return { ...pre, preView: buildImageUrl(data?.images?.[0]), id: data?.images?.[0] };
            });
            setSpec({
                height: data?.specs?.height,
                length: data?.specs?.length,
                width: data?.specs?.width,
                weight: data?.specs?.weight,
                design: data?.specs?.design,
                material: data?.specs?.material,
                feature: data?.specs?.feature,
            });

            const sub = data?.images?.slice(1).map((img: any) => ({ url: '', preView: buildImageUrl(img), id: img }));
            setsubimg(!!sub ? sub : []);
            setSelectedColors(!!data?.specs?.colors ? data?.specs?.colors : []);
        }
    }, [l_product]);

    const handleAddItem = (id: number) => {
        setSelectedColors((pre) => {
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

    const m_product = useMutationHook(async (mutationData: any) => {
        return await ProductService.updateProduct(d_product?.data?.id, mutationData);
    });

    const m_spec = useMutationHook(async (mutationData: any) => {
        return await SpecService.updateSpec(d_product?.data?.spec_id, mutationData);
    });

    const handleUpdate = async () => {
        if (name.trim().length > 0 && !(price === undefined) && !!Number(price)) {
            const idsImage = [];
            const sub: { url?: any; preView: string; id?: string }[] = [];
            const formData = new FormData();
            formData.append('upload_preset', 'da2-web');

            let next = true;

            if (image.url) {
                formData.append('file', image.url);
                const imageUpload = (await Clound.uploadImage(formData)).public_id;
                if (imageUpload) {
                    setImage((prev) => ({ id: imageUpload, url: null, preView: image.preView }));
                    idsImage.push(imageUpload);
                }
            } else {
                if (image.id) {
                    idsImage.push(image.id);
                }
            }

            for (var i = 0; i < subimg?.length; i++) {
                if (subimg[i].url) {
                    formData.append('file', subimg[i].url);
                    const imageUpload = (await Clound.uploadImage(formData)).public_id;

                    if (imageUpload) {
                        idsImage.push(imageUpload);
                        sub.push({ id: imageUpload, url: null, preView: subimg[i].preView! });
                    }
                } else {
                    if (subimg[i].id) {
                        idsImage.push(subimg[i].id);
                    }
                    sub.push(subimg[i]);
                }
            }
            setsubimg(sub);

            const d: {
                name: string;
                description?: string;
                short_des?: string;
                price: number | string;
                discount?: number | string;
                quantity?: number | string;
                images?: string;
                tags?: string;
                category_id?: number | string;
            } = {
                name,
                price: price,
            };

            if (quantity) {
                const qa = Number(quantity);
                if (!!qa) {
                    d['quantity'] = quantity;
                } else {
                    setMessage({ type: 'Warring', text: 'Quantity must be a number' });
                    setErrQa('Quantity must be a number');
                    handleShowMessage();
                    next = false;
                }
            }

            if (discount) {
                const dis = Number(discount);
                if (!!dis) {
                    if (dis >= 0 && dis <= 99) {
                        d['discount'] = discount;
                    } else {
                        setMessage({ type: 'Warring', text: 'Update failed (Discount: [0, 99])' });
                        setErrDis('Discount: [0, 99]');
                        next = false;
                    }
                } else {
                    setMessage({ type: 'Warring', text: 'Discount must be a number' });
                    setErrDis('Discount must be a number');
                    next = false;
                }
            }

            if (next) {
                if (shortdes) {
                    d['short_des'] = shortdes;
                }

                if (des) {
                    d['description'] = des;
                }

                if (idsImage.length > 0) {
                    d['images'] = JSON.stringify(idsImage);
                }

                if (tags) {
                    d['tags'] = JSON.stringify(tags.split(','));
                }

                if (selectedCategory) {
                    d['category_id'] = selectedCategory;
                }
                m_product.mutate(d);
                // -------------------------------------------------------
            } else {
                handleShowMessage();
            }
        } else {
            if (name.trim().length <= 0) {
                setErrName('Name is empty');
            }

            if (price === undefined) {
                setErrPrice('Price is empty');
            }

            if (!Number(price)) {
                setErrPrice('Price must be a number');
            }
            setMessage({ type: 'Error', text: 'Update failed' });
            handleShowMessage();
        }
    };

    useEffect(() => {
        if (m_product.data) {
            if (m_product.data.success) {
                const { height, width, weight, length } = spec;
                let next = true;
                if (height) {
                    if (!Number(height)) {
                        setErrHeight('Height must be a number');
                        setMessage({ type: 'Error', text: 'Height must be a number' });
                        next = false;
                    }
                }

                if (length) {
                    if (!Number(length)) {
                        setErrLength('Length must be a number');
                        setMessage({ type: 'Error', text: 'Length must be a number' });
                        next = false;
                    }
                }

                if (width) {
                    if (!Number(width)) {
                        setErrWidth('Width must be a number');
                        setMessage({ type: 'Error', text: 'Width must be a number' });
                        next = false;
                    }
                }

                if (weight) {
                    if (!Number(weight)) {
                        setErrWeight('Weight must be a number');
                        setMessage({ type: 'Error', text: 'Weight must be a number' });
                        next = false;
                    }
                }
                if (next) {
                    const s: any = spec;
                    s['colors'] = JSON.stringify(selectedColors);

                    m_spec.mutate(spec);
                } else {
                    handleShowMessage();
                }
            }
        }
    }, [m_product.isPending]);

    useEffect(() => {
        if (m_spec.data) {
            if (m_spec.data.success) {
                setMessage({ type: 'Success', text: 'Update successfully' });
            } else {
                setMessage({ type: 'Error', text: 'Update specifications faild' });
            }

            setShow(true);

            setTimeout(() => {
                setShow(false);
                setMessage({ text: '' });
            }, 1000);
        }
    }, [m_spec.isPending]);

    return (
        <div className="relative mx-[25px] flex h-[99.8%] flex-col overflow-hidden">
            <Message isShow={show} location="right" data={message} />
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="text-[#3C3C3C]">Product</span>
                <span className="font-medium text-[#000]"> / </span>
                <span
                    onClick={() => {
                        setPage(1);
                    }}
                    className="cursor-pointer font-medium text-[#2876FC]"
                >
                    {name}
                </span>{' '}
                <span
                    onClick={() => {
                        setPage(2);
                    }}
                    className={cn('group cursor-pointer hover:text-[#2876fcd7]', { '!text-[#2876FC]': page === 2 })}
                >
                    <ArrowRight className="mb-[2px] inline-block h-3 w-[7px]" />
                    <ArrowRight className="mb-[2px] inline-block h-3 w-[7px]" />{' '}
                    <span className="underline-offset-0 transition-all group-hover:underline group-hover:underline-offset-2">
                        customer reviews
                    </span>
                </span>
            </h1>

            <div className="mt-[20px] flex flex-1 rounded-[6px]">
                <div className="relative flex-1 rounded-[6px] bg-white">
                    {page === 1 ? (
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
                                            setPrice(e.target.value);
                                            setErrPrice('');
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
                                        value={discount}
                                        error={errDis}
                                        onChange={(e) => {
                                            setDiscount(e.target.value);
                                            setErrDis('');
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
                                    <Input
                                        tabIndex={1}
                                        value={quantity}
                                        error={errQa}
                                        onChange={(e) => {
                                            setQuantity(e.target.value);
                                            setErrQa('');
                                        }}
                                        className={{
                                            label: 'font-[350]',
                                            input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Quantity"
                                        placeholder="100"
                                    />
                                </div>
                            </div>
                            <div className="mt-[15px] pl-1 pr-3">
                                <h3 className="my-[8px] mt-[25px] text-xl">Thumbnail</h3>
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
                                                    hidden
                                                    onChange={(e) => {
                                                        if (e.target.files?.[0]) {
                                                            const file = e.target.files[0];
                                                            setsubimg((prev) => {
                                                                return [
                                                                    ...prev,
                                                                    {
                                                                        preView: URL.createObjectURL(file),
                                                                        url: file,
                                                                        id: '',
                                                                    },
                                                                ];
                                                            });
                                                        }
                                                    }}
                                                />
                                                <p className="mt-2 text-[12.25px]">Tải ảnh lên</p>
                                            </label>
                                        </div>
                                        {subimg?.map((item, key) => {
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
                                                                    setsubimg((prev) =>
                                                                        prev.map((old) =>
                                                                            old.preView === item.preView
                                                                                ? {
                                                                                      preView:
                                                                                          URL.createObjectURL(file),
                                                                                      url: file,
                                                                                      id: '',
                                                                                  }
                                                                                : old,
                                                                        ),
                                                                    );
                                                                }
                                                            }}
                                                        />
                                                    </label>
                                                    <button
                                                        onClick={() => {
                                                            setsubimg((pre) =>
                                                                pre.filter((img) => img.preView !== item.preView),
                                                            );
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
                            <div className="mt-[15px] pl-1 pr-3">
                                <h3 className="mb-1 mt-[25px] text-xl">Specifications</h3>
                                <div className="grid grid-cols-4 gap-x-4 pl-1 pr-3">
                                    <div className="w-full">
                                        <Input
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
                                        />
                                    </div>
                                    <div className="w-full">
                                        <Input
                                            tabIndex={1}
                                            error={errLength}
                                            value={!!spec.length ? spec.length : ''}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, length: e.target.value };
                                                });
                                                setErrLength('');
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Length"
                                            placeholder="100cm"
                                        />
                                    </div>
                                    <div className="w-full">
                                        <Input
                                            tabIndex={1}
                                            value={!!spec.width ? spec.width : ''}
                                            error={errWidth}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, width: e.target.value };
                                                });
                                                setErrWidth('');
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Width"
                                            placeholder="100cm"
                                        />
                                    </div>
                                    <div className="w-full">
                                        <Input
                                            tabIndex={1}
                                            error={errWeight}
                                            value={!!spec.weight ? spec.weight : ''}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, weight: e.target.value };
                                                });
                                                setErrWeight('');
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Weight"
                                            placeholder="100kg"
                                        />
                                    </div>
                                </div>
                                <div className="mt-[15px] flex w-full pl-1 pr-3">
                                    <div className="w-full">
                                        <Input
                                            tabIndex={1}
                                            value={!!spec?.material ? spec?.material : ''}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, material: e.target.value };
                                                });
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Material"
                                            placeholder="Material"
                                        />
                                    </div>
                                    <div className="ml-4 w-full">
                                        <Input
                                            tabIndex={1}
                                            value={!!spec.design ? spec.design : ''}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, design: e.target.value };
                                                });
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Design"
                                            placeholder="Design"
                                        />
                                    </div>
                                </div>
                                <div className="mt-[15px] flex w-full pb-1 pl-1 pr-3">
                                    <div className="w-full">
                                        <Input
                                            tabIndex={1}
                                            value={!!spec.feature ? spec.feature : ''}
                                            onChange={(e) => {
                                                setSpec((pre) => {
                                                    return { ...pre, feature: e.target.value };
                                                });
                                            }}
                                            className={{
                                                label: 'font-[350]',
                                                input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                            }}
                                            label="Feature"
                                            placeholder="Feature"
                                        />
                                    </div>
                                    <div className="ml-4 w-full">
                                        <SelectBox
                                            label="Colors"
                                            value={d_color?.data
                                                ?.filter((c: any) => selectedColors.includes(c.id))
                                                .map((c: any) => c.hex)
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
                                                                if (item.hex.includes(searchColors)) {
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
                                                                                    {item.hex}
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
                                                                                {item.hex}
                                                                            </div>
                                                                        }
                                                                    />
                                                                );
                                                            }
                                                        })}
                                                        <div className="sticky bottom-0 flex w-full items-center justify-center bg-white pt-2">
                                                            <Button primary>Create</Button>
                                                        </div>
                                                    </div>
                                                );
                                            }}
                                        />
                                    </div>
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
                                            rows={3}
                                            maxLength={1200}
                                        />
                                    </div>
                                </div>
                                {/*  */}

                                <div className="mt-[15px] w-full pb-1 pl-1 pr-3">
                                    <div className="w-full">
                                        <MyCkeditor
                                            data={des}
                                            onChange={(data) => {
                                                setDes(data);
                                            }}
                                        />
                                        {/* <Textarea
                                        tabIndex={1}
                                        value={!!des ? des : ''}
                                        onChange={(e) => {
                                            setDes(e.target.value);
                                        }}
                                        className={{
                                            label: 'font-[350]',
                                            input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Desctiprion"
                                        placeholder="Description"
                                        rows={5}
                                        maxLength={1200}
                                    /> */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="absolute bottom-6 left-4 right-4 top-4">
                            <InputComment
                                user={{
                                    avatar: buildImageUrl(user.avatar),
                                    name: user.name,
                                }}
                                value={txtComment}
                                onChange={(e) => {
                                    setTxtComment(e.target.value);
                                }}
                            />
                            <div className="mt-2 h-full scroll-2">
                                {d_review?.data.map((item: any) => {
                                    return <Item key={item.id} data={item.content} />;
                                })}
                                {/* end */}
                                <div className="bottom-[40px] h-[45px] bg-white"></div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="ml-[16.5px] flex flex-col rounded-[6px] bg-white p-6">
                    <p className="mb-[4px] text-xl font-medium">Preview</p>
                    <ProductCard
                        data={{
                            id: d_product?.data.id,
                            title: name,
                            price: !!price ? price : '',
                            discount: discount,
                            sold: '100đ',
                            colors: d_color?.data.filter((color: any) => selectedColors.includes(color.id)),
                            image: image?.preView!,
                        }}
                        className="w-[235px]"
                    />
                    <div className="flex flex-1">
                        <Button
                            onClick={() => {
                                if (page === 2) {
                                    setPage(1);
                                } else {
                                    handleUpdate();
                                }
                            }}
                            primary
                            className="mx-auto mt-auto rounded-none"
                        >
                            Update
                        </Button>
                    </div>
                </div>
            </div>

            <Modal
                keyid="category-create"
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

export default ProductDetailTest;
