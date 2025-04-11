import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import RoomService from '~/client/services/RoomService';
import Image from '~/components/Image';
import config from '~/config';
import { cn } from '~/utils/cn';
import { buildImageUrl } from '~/utils/function';

const fetchRoomList = async () => {
    return await RoomService.getRoomList({ limit: 10, page: 1 });
};
function SubNav() {
    // const [dtrender, setdtrender] = useState([]);
    const { data, isLoading } = useQuery({
        queryKey: ['get-room-list-client'],
        queryFn: fetchRoomList,
        refetchOnWindowFocus: false,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    const renderIcon = (icon: string, image: string) => {
        if (!!icon) {
            return (
                <div className="mr-2 size-[20px] w-auto">
                    <Image src={buildImageUrl(icon)} />
                </div>
            );
        } else if (image) {
            return (
                <div className="mr-2 size-[22px] h-auto w-auto overflow-hidden rounded-md">
                    <Image src={buildImageUrl(image)} />
                </div>
            );
        }
        return <></>;
    };

    return (
        <div className={cn('grid gap-4 !bg-black/85 px-5 py-5 backdrop-blur-sm', 'md:w-[1150px] md:grid-cols-4')}>
            {data?.data?.map((item: any) => {
                return (
                    <NavLink
                        key={item.id}
                        tabIndex={0}
                        to={`${config.routes.client.room[0]}/${item.slug}`}
                        className={(nav) =>
                            cn(
                                'relative flex w-full justify-between px-2 text-base font-normal',
                                'transition-all hover:text-primary',
                                'before:absolute before:left-0 before:right-full before:top-[26px] before:h-[1.5px] before:bg-[#F1A12D] before:transition-all before:content-[""]',
                                'hover:before:right-0',
                                {
                                    '!text-primary before:w-full': nav.isActive,
                                },
                            )
                        }
                    >
                        <div className="flex">
                            {(!!item.icon || !!item.image) && renderIcon(item.icon, item.image)}
                            <span>{item.name}</span>
                        </div>
                        <span className="text-[15px] font-light">({item.products_count})</span>
                    </NavLink>
                );
            })}
        </div>
    );
}

export default SubNav;
