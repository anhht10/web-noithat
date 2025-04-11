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
            className="flex h-max min-h-screen items-center justify-center bg-cover bg-bottom"
        >
            <main className="w-[437px]">
                <div className="w-full rounded-[6px] bg-[#FDF6EB] bg-opacity-60 px-4 py-7">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default memo(AuthLayout);
