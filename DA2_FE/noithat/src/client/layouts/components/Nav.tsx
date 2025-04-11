import { NavLink } from 'react-router-dom';
import config from '~/config';
import { cn } from '~/utils/cn';
import SubNav from './SubNav';
import Tippy from '@tippyjs/react/headless';
import 'tippy.js/dist/tippy.css';
import { memo } from 'react';

interface Props {
    open?: boolean;
}

function Nav({ open = false }: Props) {
    // const [isOpenSubMenu, setIsOpenSubMenu] = useState(false);

    return (
        <div
            className={cn(
                'h-full shrink-0 font-medium *:mx-[6.33px] *:inline-block *:text-xl *:text-white',
                'absolute left-0 top-full w-screen !bg-black/90 px-2 backdrop-blur-sm transition-all *:my-2 *:block',
                open ? 'h-screen' : 'h-0 overflow-hidden',
                open ? 'm-540:w-[300px]' : 'm-540:w-[0] m-540:overflow-hidden m-540:p-0',
                'md:static md:!size-auto md:!bg-transparent md:backdrop-blur-none md:*:inline-block',
            )}
        >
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
                                '',
                                'transition-all hover:text-primary',
                                'before:absolute before:top-6 before:h-[1.5px] before:w-0 before:bg-[#F1A12D] before:transition-all before:content-[""]',
                                'hover:before:w-full',
                                //
                                'hidden w-full',
                                'md:relative md:inline',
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
            <div className={cn('group/subMenu', 'md:!hidden')}>
                <NavLink
                    tabIndex={-1}
                    to={config.routes.client.room[0]}
                    className={(nav) =>
                        cn(
                            'relative',
                            'transition-all hover:text-primary',
                            'before:absolute before:top-6 before:h-[1.5px] before:w-0 before:bg-[#F1A12D] before:transition-all before:content-[""]',
                            'hover:before:w-full',

                            //
                            'inline-block w-full',

                            {
                                '!text-primary before:w-full': nav.isActive,
                            },
                        )
                    }
                >
                    Rooms
                </NavLink>
                <div className="h-0 max-h-[500px] overflow-hidden transition-all group-hover/subMenu:h-auto group-hover/subMenu:scroll-2">
                    <SubNav />
                </div>
            </div>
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
        </div>
    );
}

export default memo(Nav);
