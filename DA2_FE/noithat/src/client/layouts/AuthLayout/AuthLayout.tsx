import { memo } from 'react';
import { Outlet } from 'react-router-dom';
import { images } from '~/assets/images';

function AuthLayout() {
    return (
        <div
            style={{
                backgroundImage: `linear-gradient(45deg, rgb(0 0 0 / 30%), rgb(0 0 0 / 0%)), url(${images.bg_login})`,
                // backgroundSize: 'cover',
                // backgroundPosition: 'center',
                // height: '100vh', // Đảm bảo chiều cao đầy đủ
                // width: '100%', // Đảm bảo chiều rộng đầy đủ
            }}
            className="flex h-max min-h-screen items-center justify-end bg-cover bg-bottom pr-[145.84px]"
        >
            <main className="w-[437px]">
                <div className="h-[614px] w-full rounded-[32px] bg-[#FDF6EB] bg-opacity-60 px-9 py-7">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default memo(AuthLayout);
