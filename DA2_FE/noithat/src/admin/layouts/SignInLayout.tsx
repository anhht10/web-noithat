import { Outlet } from 'react-router-dom';
import { images } from '~/assets/images';
import Image from '~/components/Image';

function SignInLayout() {
    return (
        <div
            style={{
                backgroundImage: `url(${images.admin_login})`,
                // backgroundSize: 'cover',
                // backgroundPosition: 'center',
                // height: '100vh', // Đảm bảo chiều cao đầy đủ
                // width: '100%', // Đảm bảo chiều rộng đầy đủ
            }}
            className="relative flex h-max min-h-screen items-center justify-center overflow-hidden bg-cover bg-bottom"
        >
            <Image src={images.subImg} className="w absolute size-[2420.03px]" />
            <main className="w-[440px]">
                <div className="h-[545px] w-full rounded-[32px] bg-[#C4C4C4] bg-opacity-40 px-9 py-10 backdrop-blur-[2px]">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default SignInLayout;
