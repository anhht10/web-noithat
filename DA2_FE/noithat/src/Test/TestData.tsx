import Tippy from '@tippyjs/react';
import Status from '~/admin/components/Status/Status';
import { images } from '~/assets/images';
import Checkbox from '~/components/Checkbox/Checkbox';
import Image from '~/components/Image';
import Loading from '~/components/Loading/Loading';
import { buildImageUrl, formatDate, formatNumber } from '~/utils/function';

export const tableData = {
    col: ['Oder Id', 'Customer', 'Amount', 'Discount', 'Status'],
    rows: [
        {
            data: [
                1,
                <div className="flex items-center gap-x-2 overflow-hidden">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span className="truncate">Hoang anhsdsdsdsds</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.0000000</div>,
                '11%',
                <Status type="Processing" />,
            ],
        },
        {
            data: [
                1,
                <div className="flex items-center gap-x-2">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span>Hoang anh</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.00</div>,
                '11%',
                <Status type="Cancelled" />,
            ],
        },
        {
            data: [
                1,
                <div className="flex items-center gap-x-2">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span>Hoang anh</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.00</div>,
                '11%',
                <Status type="Fail" />,
            ],
        },
        {
            data: [
                1,
                <div className="flex items-center gap-x-2">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span>Hoang anh</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.00</div>,
                '11%',
                <Status type="Processing" />,
            ],
        },
        {
            data: [
                1,
                <div className="flex items-center gap-x-2">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span>Hoang anh</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.00</div>,
                '11%',
                <Status type="Paid" />,
            ],
        },
        {
            data: [
                1,
                <div className="flex items-center gap-x-2">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span>Hoang anh</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.00</div>,
                '11%',
                <Status type="Processing" />,
            ],
        },
        {
            data: [
                1,
                <div className="flex items-center gap-x-2">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span>Hoang anh</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.00</div>,
                '11%',
                <Status type="Processing" />,
            ],
        },
        {
            data: [
                1,
                <div className="flex items-center gap-x-2">
                    <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                    <span>Hoang anh</span>
                </div>,
                <div className="max-w-[200px] truncate">$100.00</div>,
                '11%',
                <Status type="Paid" />,
            ],
        },
    ],
};

export const tableUser = {
    col: [
        <div className="flex *:mr-[13px]">
            <div
                onClick={(e) => {
                    e.preventDefault();
                }}
                className="size-[14px] bg-[#D9D9D9]"
            ></div>
            <p className="min-w-[15px]">#</p>
            <p className="min-w-[15px]">Id</p>
            <p>Name</p>
        </div>,
        'Email',
        'Password',
        'Create at',
        'Update at',
    ],
    rows: [
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div data-checkbox={true} className="size-[14px] bg-[#D9D9D9]"></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                if (!e.target.dataset.checkbox) {
                    console.log(1);
                } else {
                    console.log(2);
                }
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <div
                        onClick={(e) => {
                            e.preventDefault();
                        }}
                        className="size-[14px] bg-[#D9D9D9]"
                    ></div>
                    <p className="min-w-[15px]">1</p>
                    <p className="min-w-[15px]">1</p>
                    <div className="flex items-center gap-x-2">
                        <Image className="size-9 flex-shrink-0 rounded-full" src={buildImageUrl('my-avatar')} />
                        Hoàng Anh
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">anh@gmail.com</div>,
                <div className="max-w-[200px] truncate">
                    .................................
                    ...................................................................................................
                </div>,
                '10 / 12 / 2005',
                '10 / 12 / 2005',
            ],
            action: (e: any) => {
                console.log(e.target);
            },
        },
    ],
};

export const tableOrderUser = {
    col: ['Id', 'Number', 'Amount', 'Date', 'Status'],
    rows: [
        {
            data: [1, '100 items', <div className="max-w-[200px] truncate">$100.000</div>, '11%', 'paid'],
        },
        {
            data: [1, '100 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '100 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '100 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '100 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '100 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '100 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '111 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '111 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '111 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '111 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '111 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
        {
            data: [1, '111 items', <div className="max-w-[200px] truncate">$100.00</div>, '11%', 'paid'],
        },
    ],
};

const a = ['pending', 'approved', 'refused'];
const b = ['pending', 'approved', 'refused'];
export const tablePost = {
    rows: [
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <Checkbox
                        className={{ label: '!mr-[5px] h-[30px] px-[8px]', box: 'size-[12px]' }}
                        onClick={() => {}}
                    />
                    <p className="min-w-[15px]">{1}</p>
                    <p className="min-w-[15px]">{1}</p>
                    <div className="!mr-[4px] flex gap-x-2">
                        <Image className="size-[70px] flex-shrink-0 rounded-[5px]" src={images.bed} />
                        <Tippy content={'Algerian man to stand trial for molesting 10-year-old girl in HCMC'}>
                            <p className="line-clamp-2 truncate text-wrap font-[450]">
                                {'Algerian man to stand trial for molesting 10-year-old girl in HCMC'}
                            </p>
                        </Tippy>
                        {/* {item.name} */}
                    </div>
                </div>,
                <div className="flex items-center *:mr-[13px]">
                    <div className="flex items-center gap-x-2">
                        <Image className="size-10 flex-shrink-0 rounded-full" src={images.banner} />
                        {'Hoàng Thế Anh'}
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">{1000}</div>,
                <div className="max-w-[200px] truncate">{'17 thg 11, 2024'}</div>,
                <div className="flex">
                    <div
                        className="pr-1"
                        onClick={(e) => {
                            e.stopPropagation();
                        }}
                    >
                        <Status
                            type={
                                b[0] === a[1]
                                    ? 'Paid'
                                    : b[0] === a[0]
                                      ? 'Processing'
                                      : b[0] === a[3]
                                        ? 'Cancelled'
                                        : 'Fail'
                            }
                            text={b[0]}
                        />
                    </div>
                    |
                    <div className="relative pl-1">
                        <Loading isLoading={false} className="left-1 rounded-[6px] backdrop-blur-[1px]">
                            <div
                                onClick={(e) => {
                                    e.stopPropagation();
                                }}
                            >
                                <Status
                                    type={b[0] === 'pending' || b[0] === a[1] ? 'Cancelled' : 'Undefined'}
                                    text={b[0] === a[0] ? 'refuse' : b[0] === a[1] ? 'take down' : 'refused'}
                                />
                            </div>
                        </Loading>
                    </div>
                </div>,
            ],
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <Checkbox
                        className={{ label: '!mr-[5px] h-[30px] px-[8px]', box: 'size-[12px]' }}
                        onClick={() => {}}
                    />
                    <p className="min-w-[15px]">{1}</p>
                    <p className="min-w-[15px]">{1}</p>
                    <div className="!mr-[4px] flex gap-x-2">
                        <Image className="size-[70px] flex-shrink-0 rounded-[5px]" src={images.bannerShop} />
                        <Tippy content={'Lawyers ask court to ‘spare’ Truong My Lan’s life'}>
                            <p className="line-clamp-2 truncate text-wrap font-[450]">
                                {'Lawyers ask court to ‘spare’ Truong My Lan’s life'}
                            </p>
                        </Tippy>
                        {/* {item.name} */}
                    </div>
                </div>,
                <div className="flex items-center *:mr-[13px]">
                    <div className="flex items-center gap-x-2">
                        <Image className="size-10 flex-shrink-0 rounded-full" src={images.bg_login} />
                        {'Nguyễn Thị Kim Thoa'}
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">{1000}</div>,
                <div className="max-w-[200px] truncate">{'17 thg 11, 2024'}</div>,
                <div className="flex">
                    <div
                        className="pr-1"
                        onClick={(e) => {
                            e.stopPropagation();
                        }}
                    >
                        <Status
                            type={
                                b[1] === a[1]
                                    ? 'Paid'
                                    : b[1] === a[0]
                                      ? 'Processing'
                                      : b[1] === a[3]
                                        ? 'Cancelled'
                                        : 'Fail'
                            }
                            text={b[1]}
                        />
                    </div>
                    |
                    <div className="relative pl-1">
                        <Loading isLoading={false} className="left-1 rounded-[6px] backdrop-blur-[1px]">
                            <div
                                onClick={(e) => {
                                    e.stopPropagation();
                                }}
                            >
                                <Status
                                    type={b[1] === 'pending' || b[1] === a[1] ? 'Cancelled' : 'Undefined'}
                                    text={b[1] === a[0] ? 'refuse' : b[1] === a[1] ? 'take down' : 'refused'}
                                />
                            </div>
                        </Loading>
                    </div>
                </div>,
            ],
        },
        {
            data: [
                <div className="flex items-center *:mr-[13px]">
                    <Checkbox
                        className={{ label: '!mr-[5px] h-[30px] px-[8px]', box: 'size-[12px]' }}
                        onClick={() => {}}
                    />
                    <p className="min-w-[15px]">{1}</p>
                    <p className="min-w-[15px]">{1}</p>
                    <div className="!mr-[4px] flex gap-x-2">
                        <Image className="size-[70px] flex-shrink-0 rounded-[5px]" src={images.chair1} />
                        <Tippy content={"Super Typhoon Man-yi batters Philippines' most populous island"}>
                            <p className="line-clamp-2 truncate text-wrap font-[450]">
                                {"Super Typhoon Man-yi batters Philippines' most populous island"}
                            </p>
                        </Tippy>
                        {/* {item.name} */}
                    </div>
                </div>,
                <div className="flex items-center *:mr-[13px]">
                    <div className="flex items-center gap-x-2">
                        <Image className="size-10 flex-shrink-0 rounded-full" src={images.chair} />
                        {'Đặng Thanh'}
                    </div>
                </div>,
                <div className="max-w-[200px] truncate">{1000}</div>,
                <div className="max-w-[200px] truncate">{'17 thg 11, 2024'}</div>,
                <div className="flex">
                    <div
                        className="pr-1"
                        onClick={(e) => {
                            e.stopPropagation();
                        }}
                    >
                        <Status
                            type={
                                b[2] === a[1]
                                    ? 'Paid'
                                    : b[2] === a[0]
                                      ? 'Processing'
                                      : b[2] === a[3]
                                        ? 'Cancelled'
                                        : 'Fail'
                            }
                            text={b[2]}
                        />
                    </div>
                    |
                    <div className="relative pl-1">
                        <Loading isLoading={false} className="left-1 rounded-[6px] backdrop-blur-[1px]">
                            <div
                                onClick={(e) => {
                                    e.stopPropagation();
                                }}
                            >
                                <Status
                                    type={b[2] === 'pending' || b[2] === a[1] ? 'Cancelled' : 'Undefined'}
                                    text={b[2] === a[0] ? 'refuse' : b[2] === a[1] ? 'take down' : 'refused'}
                                />
                            </div>
                        </Loading>
                    </div>
                </div>,
            ],
        },
    ],
};
