import { NavLink } from 'react-router-dom';
import config from '~/config';
import { cn } from '~/utils/cn';
import SubNav from './SubNav';
import Tippy from '@tippyjs/react';

function Nav() {
    return (
        // <></>

        <div className="h-full font-medium *:mx-[6.33px] *:inline-block *:text-xl *:text-white">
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
        </div>
    );
}

export default Nav;
