import React, { memo } from 'react';
import { NavLink } from 'react-router-dom';
import config from '~/config';
import { cn } from '~/utils/cn';

interface Props {
    to?: string;
    title: string;
    icon?: React.ReactNode;
    iconActive?: React.ReactNode;
    isEnd?: boolean;
}

function MenuItem({ to = config.routes.admin.dashboard, title, icon, iconActive, isEnd = false }: Props) {
    return (
        <NavLink
            tabIndex={-1}
            className={(nav) =>
                cn(
                    {
                        'bg-[#6D9BFF] text-white': nav.isActive,
                        '': !nav.isActive,
                    },
                    'flex h-min w-full px-[25px] py-[14px]',
                )
            }
            to={to}
            end={isEnd}
        >
            {/* <i className="mx-[6px]">
                <span className={cn('icon')}>{icon}</span>
                <span className={cn('icon-active')}>{iconActive}</span>
            </i> */}
            <span className={cn('text-lg font-normal leading-[1]')}>{title}</span>
        </NavLink>
    );
}

export default memo(MenuItem);
