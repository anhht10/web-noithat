import config from '~/config';
import Nav from '../../components/Sidebar/Nav';
import Sidebar from '../../components/Sidebar/Sidebar';
import Review_1 from './Review_1';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { cn } from '~/utils/cn';

const nav = [
    { id: 1, title: 'Chưa đánh giá' },
    { id: 2, title: 'Đã đánh giá' },
];

function Review() {
    const [isActive, setIsActive] = useState(1);
    return (
        <div className="relative overflow-hidden">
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
                            <span className="font-normal text-[#f1a12d]">/ review</span>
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
                        <h3 className="text-xl">Đánh gia của tôi</h3>
                    </header>
                    <nav className="w-full max-w-[972px] overflow-hidden bg-[#e5e5e57c]">
                        <div className="grid grid-cols-2">
                            {nav.map((item: any) => (
                                <div
                                    onClick={() => {
                                        setIsActive(item.id);
                                    }}
                                    key={item.id}
                                    className={cn(
                                        'w-full min-w-[200px] shrink-0 whitespace-nowrap border-b-[2px] border-transparent px-3 py-[10px] text-center hover:border-b-blue-900 hover:text-blue-800',
                                        {
                                            'border-b-blue-900 text-blue-800': isActive === item.id,
                                        },
                                    )}
                                >
                                    {item.title}
                                </div>
                            ))}
                        </div>
                    </nav>
                    <div className="mt-5">
                        <Review_1></Review_1>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Review;
