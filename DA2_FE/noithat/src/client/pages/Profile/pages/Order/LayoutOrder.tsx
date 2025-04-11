import { Link, NavLink, Outlet } from 'react-router-dom';
import Nav from '../../components/Sidebar/Nav';
import config from '~/config';
import Sidebar from '../../components/Sidebar/Sidebar';
import { cn } from '~/utils/cn';
import { MouseEventHandler, useRef, useState } from 'react';
import { ArrowNextIcon, ArrowPrevIcon } from '~/components/Icons';

const nav = [
    { to: config.routes.client.meorder[0], isEnd: true, title: 'Tất cả' },
    { to: config.routes.client.meorder[2], isEnd: true, title: 'Đang chờ xử lý' },
    { to: config.routes.client.meorder[4], isEnd: true, title: 'Đã hoàn thành' },
    { to: config.routes.client.meorder[5], isEnd: true, title: 'Đa hủy' },
    { to: config.routes.client.meorder[7], isEnd: true, title: 'Trả hàng' },
    { to: config.routes.client.meorder[6], isEnd: true, title: 'Giao dịch thất bại' },
];

function LayoutOrder() {
    const [lr, setLr] = useState<0 | 1 | 2>(0);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [startPosition, setStartPosition] = useState<number>(0);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);

    const handleMouseDown: MouseEventHandler<HTMLDivElement> = (e) => {
        e.preventDefault();

        setIsDragging(true);
        setStartPosition(e.clientX);
    };

    const handleMouseMove: MouseEventHandler<HTMLDivElement> = (e) => {
        if (!isDragging) return;

        const deltaX = e.clientX;
        const scl = e.currentTarget.scrollLeft;
        const t = scl - (deltaX - startPosition) * 2;

        e.currentTarget.scrollTo(t, 0);
    };

    const handleMouseUp: MouseEventHandler<HTMLDivElement> = () => {
        setIsDragging(false);
    };

    const handleMouseLeave: MouseEventHandler<HTMLDivElement> = () => {
        setIsDragging(false);
    };
    const handleScroll = (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
        const scrollX = e.currentTarget.scrollLeft;
        const sw = e.currentTarget as HTMLDivElement;

        if (scrollX <= 0) {
            setLr(0);
        } else if (scrollX >= sw.scrollWidth - sw.offsetWidth - 80) {
            setLr(1);
        } else {
            setLr(2);
        }
    };

    const handleToLeft = () => {
        if (scrollContainerRef.current) {
            const e = scrollContainerRef.current;

            e.scrollTo(0, 0);
        }
    };

    const handleToRight = () => {
        if (scrollContainerRef.current) {
            const e = scrollContainerRef.current;

            e.scrollTo(e.scrollWidth - e.offsetWidth, 0);
        }
    };

    return (
        <>
            <div className="pt-[90px]">
                <div className="mb-[13px] h-10 w-full bg-[#f9f9f9]">
                    <div className="mx-auto flex h-full max-w-max-w-content items-center px-3">
                        <p className="font-light">
                            <Link
                                className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                                to={config.routes.client.home}
                            >
                                Home
                            </Link>{' '}
                            /{' '}
                            <Link
                                className="underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-2"
                                to={config.routes.client.meprofile}
                            >
                                me
                            </Link>{' '}
                            <span className="font-normal text-[#f1a12d]">/ order</span>
                        </p>
                    </div>
                </div>
            </div>
            <div className="mx-auto flex max-w-max-w-content px-3 pb-[50px] pt-4">
                <Sidebar>
                    <Nav></Nav>
                </Sidebar>
                <section className="ml-[28px] flex-1">
                    <header className="sticky top-[44px] z-[1] mb-3 bg-white/90 px-2 py-2 backdrop-blur-sm">
                        <h3 className="text-xl">Đơn hàng của tôi</h3>
                    </header>
                    <nav className="flex w-full max-w-[972px] items-center bg-[#e5e5e57c]">
                        {(lr === 1 || lr === 2) && (
                            <button
                                onClick={handleToLeft}
                                className="mr-2 flex h-[30px] w-[36px] items-center justify-center rounded-full hover:bg-[#8b8b8b]"
                            >
                                <ArrowPrevIcon className="size-[14px]" />
                            </button>
                        )}
                        <div
                            onScroll={handleScroll}
                            ref={scrollContainerRef}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseLeave}
                            className="scroll-0 flex"
                        >
                            {nav.map((item: any, key) => (
                                <NavLink
                                    key={key}
                                    to={item.to}
                                    end={item.isEnd}
                                    className={(nav) =>
                                        cn(
                                            'inline-block min-w-[200px] shrink-0 whitespace-nowrap border-b-[2px] border-transparent px-3 py-[10px] text-center hover:border-b-blue-900 hover:text-blue-800',
                                            {
                                                'border-b-blue-900 text-blue-800': nav.isActive,
                                            },
                                        )
                                    }
                                >
                                    {item.title}
                                </NavLink>
                            ))}
                        </div>
                        {(lr === 0 || lr === 2) && (
                            <button
                                onClick={handleToRight}
                                className="mr-2 flex h-[30px] w-[36px] items-center justify-center rounded-full hover:bg-[#8b8b8b]"
                            >
                                <ArrowNextIcon className="size-[14px]" />
                            </button>
                        )}
                    </nav>
                    <div className="mt-5">
                        <Outlet></Outlet>
                    </div>
                </section>
            </div>
        </>
    );
}

export default LayoutOrder;
