import Tippy from '@tippyjs/react/headless';
import 'tippy.js/dist/tippy.css';

import { memo, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { images } from '~/assets/images';
import { BoldCartIcon, Logo, MenuIcon, MessageIcon, SearchIcon } from '~/components/Icons';
import Image from '~/components/Image';
import { Popper } from '~/components/Popper';
import config from '~/config';
import { useAppSelector } from '~/redux/hooks';
import { RootState } from '~/redux/store';
import { cn } from '~/utils/cn';
import { buildImageUrl } from '~/utils/function';
import ProductCardLeft from '~/components/Card/Prod/ProductCartLeft';
import { CartData } from '~/client/pages/CartPage/Cart';
import User from '~/components/Popper/components/User';
import ArrowIcon from '~/components/Icons/Arrow';
import ButtonFixed from './Button/ButtonFixed';
import Search from '~/admin/components/Search';
import Notification from './Notification';
import Nav from './Nav';

function Header() {
    const user = useAppSelector((state: RootState) => state.user);
    const cart = useAppSelector((state: RootState) => state.cart);
    const [fullHeader, setFullHeader] = useState(true);
    // const [dataCart, setDataCart] = useState<CartData[]>([]);
    const tippyRef = useRef<HTMLDivElement>(null);
    const [btnScroll, setbtnScroll] = useState(false);
    const [notify, setNotify] = useState(0);
    const [isOpenMenuHeader, setIsOpenMenuHeader] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 60) {
                setFullHeader(false);
            } else {
                setFullHeader(true);
            }

            if (window.scrollY > 800) {
                setbtnScroll(true);
            } else {
                setbtnScroll(false);
            }
        };

        window.addEventListener('scroll', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return (
        <>
            <header className="fixed z-50 w-full">
                <div
                    className={cn(
                        'flex h-0 w-full items-center justify-center overflow-hidden border-b border-b-[#33333387] !bg-black/90 text-white backdrop-blur-sm transition-all',
                        { 'h-[24px]': fullHeader },
                    )}
                >
                    <p className="text-[15px]">Nội thất AL</p>
                </div>
                <nav
                    className={cn('relative w-full !bg-black/90 px-2 backdrop-blur-sm', {
                        // '!bg-black/90 backdrop-blur-sm': fullHeader && navAnimation,
                    })}
                >
                    <div className="mx-auto flex h-[50px] max-w-max-w-content items-center justify-between">
                        <div className="flex items-center">
                            <div className="flex items-center">
                                <button
                                    onClick={() =>
                                        setIsOpenMenuHeader((pre) => {
                                            return !pre;
                                        })
                                    }
                                    className={cn(
                                        'mr-2 flex size-[38px] items-center justify-center rounded-full hover:bg-[#333]',
                                        'md:hidden',
                                    )}
                                >
                                    <MenuIcon className="text-white" />
                                </button>
                                <Logo className="size-[65px]" />
                            </div>
                            <Nav open={isOpenMenuHeader} />

                            {/* <div className="h-full font-medium *:mx-[6.33px] *:inline-block *:text-xl *:text-white">
                                <NavLink
                                    tabIndex={-1}
                                    to={'/'}
                                    className={(nav) =>
                                        cn(
                                            'relative',
                                            'transition-all hover:text-primary',
                                            'before:absolute before:top-6 before:h-[1.5px] before:w-0 before:bg-[#F1A12D] before:transition-all before:content-[""]',
                                            'hover:before:w-full',
                                            {
                                                '!text-primary before:w-full': nav.isActive,
                                            },
                                        )
                                    }
                                >
                                    Home
                                </NavLink>
                                <NavLink
                                    tabIndex={-1}
                                    to={config.routes.client.shop}
                                    className={(nav) =>
                                        cn(
                                            'relative',
                                            'transition-all hover:text-primary',
                                            'before:absolute before:top-6 before:h-[1.5px] before:w-0 before:bg-[#F1A12D] before:transition-all before:content-[""]',
                                            'hover:before:w-full',
                                            {
                                                '!text-primary before:w-full': nav.isActive,
                                            },
                                        )
                                    }
                                >
                                    Shop
                                </NavLink>
                                <span>
                                    <Tippy
                                        placement="bottom-start"
                                        offset={[-13, 15]}
                                        interactive
                                        render={() => {
                                            return <SubNav />;
                                        }}
                                    >
                                        <NavLink
                                            tabIndex={-1}
                                            to={config.routes.client.room[0]}
                                            className={(nav) =>
                                                cn(
                                                    'relative',
                                                    'transition-all hover:text-primary',
                                                    'before:absolute before:top-6 before:h-[1.5px] before:w-0 before:bg-[#F1A12D] before:transition-all before:content-[""]',
                                                    'hover:before:w-full',
                                                    {
                                                        '!text-primary before:w-full': nav.isActive,
                                                    },
                                                )
                                            }
                                        >
                                            Rooms
                                        </NavLink>
                                    </Tippy>
                                </span>
                                <NavLink
                                    tabIndex={-1}
                                    to={config.routes.client.blog[0]}
                                    className={(nav) =>
                                        cn(
                                            'relative',
                                            'transition-all hover:text-primary',
                                            'before:absolute before:top-6 before:h-[1.5px] before:w-0 before:bg-[#F1A12D] before:transition-all before:content-[""]',
                                            'hover:before:w-full',
                                            {
                                                '!text-primary before:w-full': nav.isActive,
                                            },
                                        )
                                    }
                                >
                                    Blog
                                </NavLink>
                            </div> */}
                        </div>
                        {/* <div className="h-[20px] w-[368px] bg-red-50"></div> */}
                        <Search
                            className={cn(
                                'hidden w-[230px] bg-[#4545459f] text-white',
                                'm-540:[300px] m-540:flex',
                                'sm:w-[330px]',
                                'md:w-[280px]',
                                'lg:w-[365px]',
                            )}
                        />

                        <div className="flex items-center *:ml-2">
                            <button
                                className={cn(
                                    'flex size-[38px] items-center justify-center rounded-full bg-[#464646] p-[10px] text-white hover:bg-[#333]',
                                    'm-540:hidden',
                                )}
                            >
                                <SearchIcon className="h-[24px] w-[24px]" />
                            </button>

                            {!!user.email ? (
                                <>
                                    <div>
                                        <Tippy
                                            placement="bottom-start"
                                            offset={[-14, 3]}
                                            interactive
                                            render={() => {
                                                return (
                                                    <Notification
                                                        cbData={(count) => {
                                                            setNotify(count);
                                                        }}
                                                    />
                                                );
                                            }}
                                        >
                                            <div className="relative flex size-[40px] rounded-full text-white hover:bg-white/10 hover:text-primary">
                                                <MessageIcon className="m-auto w-[24px]" />
                                                {notify !== 0 && (
                                                    <div className="bg absolute right-0 flex aspect-square min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-pink-600 pt-[1px] text-[11px] text-white">
                                                        {notify <= 5 ? notify : '+5'}
                                                    </div>
                                                )}
                                            </div>
                                        </Tippy>
                                    </div>

                                    <div
                                        onClick={() => {
                                            navigate(config.routes.client.cart);
                                        }}
                                    >
                                        {!!cart.quantity ? (
                                            <Tippy
                                                // visible
                                                placement="bottom-start"
                                                interactive
                                                ref={tippyRef}
                                                render={() => {
                                                    const carts: CartData[] =
                                                        JSON.parse(localStorage.getItem(`cart-items[${user.id}]`)!) ||
                                                        [];

                                                    return (
                                                        <Popper>
                                                            <header className="text-[18px] font-medium">Recent</header>
                                                            {carts.map((item) => {
                                                                const {
                                                                    id,
                                                                    prod_id,
                                                                    title,
                                                                    slug,
                                                                    image,
                                                                    shortdes,
                                                                    price,
                                                                    amount,
                                                                    color,
                                                                } = item;
                                                                return (
                                                                    <ProductCardLeft
                                                                        key={id}
                                                                        data={{
                                                                            id,
                                                                            prod_id,
                                                                            title,
                                                                            slug,
                                                                            image: buildImageUrl(image ?? ''),
                                                                            price,
                                                                            amount,
                                                                            shortdes,
                                                                            color,
                                                                        }}
                                                                    />
                                                                );
                                                            })}
                                                        </Popper>
                                                    );
                                                }}
                                            >
                                                <div className="relative flex size-[40px] rounded-full text-white hover:bg-white/10 hover:text-primary">
                                                    <div className="bg absolute right-0 flex aspect-square min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#8A86FF] pt-[1px] text-[11px]">
                                                        {cart.quantity <= 10 ? cart.quantity : '+10'}
                                                    </div>
                                                    <BoldCartIcon className="m-auto w-[24px]" />
                                                </div>
                                            </Tippy>
                                        ) : (
                                            <div className="relative flex size-[40px] rounded-full text-white hover:bg-white/10 hover:text-primary">
                                                <BoldCartIcon className="m-auto w-[24px]" />
                                            </div>
                                        )}
                                    </div>
                                    <Tippy
                                        placement="bottom-end"
                                        offset={[2, 5]}
                                        interactive
                                        render={() => {
                                            return (
                                                <Popper className="rounded-[6px] border px-0">
                                                    <User hadLogin={true} data={user} />
                                                </Popper>
                                            );
                                        }}
                                    >
                                        <div
                                            onClick={() => navigate(config.routes.client.meprofile)}
                                            className="size-[34px]"
                                        >
                                            <Image
                                                fallback={images.default_avatar}
                                                className="rounded-full"
                                                src={buildImageUrl(user?.avatar)}
                                            />
                                        </div>
                                    </Tippy>
                                </>
                            ) : (
                                <div>
                                    <Tippy
                                        interactive
                                        placement="bottom-end"
                                        offset={[2, 5]}
                                        render={() => {
                                            return (
                                                <Popper className="rounded-[6px] border px-0">
                                                    <User data={user} />
                                                </Popper>
                                            );
                                        }}
                                    >
                                        <div className="size-[34px]">
                                            <Image
                                                fallback={images.default_avatar}
                                                className="rounded-full"
                                                src={images.default_avatar}
                                            />
                                        </div>
                                    </Tippy>
                                </div>
                            )}
                        </div>
                    </div>
                </nav>
            </header>

            <div className={cn('fixed -right-4 bottom-[90px] z-[100]', 'm-540:right-0', 'md:right-[30px]')}>
                <div
                    className={cn(
                        'absolute bottom-[25px] right-[-100px] size-[40px] animate-bounce rounded-full border border-[#9f7a5f] bg-black/25 text-white transition-all duration-1000 hover:bg-black/75',
                        {
                            '!right-[30px]': btnScroll,
                        },
                    )}
                >
                    <button
                        tabIndex={-1}
                        onClick={() => {
                            window.scrollTo(0, 0);
                        }}
                        className="absolute z-[10] flex size-[40px] outline-none"
                    >
                        <ArrowIcon className="m-auto w-[15px]" />
                    </button>
                    <div className="absolute bottom-[5px] left-[5px] right-[5px] top-[5px] animate-ping rounded-full border border-black/55"></div>
                </div>

                <div className="absolute right-[25px]">
                    <ButtonFixed />
                </div>
            </div>
        </>
    );
}

export default memo(Header);
