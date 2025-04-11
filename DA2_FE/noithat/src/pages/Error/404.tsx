import { Link } from 'react-router-dom';
import { ArrowBottom, Logo } from '~/components/Icons';
import config from '~/config';

function NotFound() {
    return (
        <div className="flex h-screen w-screen items-center justify-center">
            <div className="flex flex-col items-center">
                <h1 className="text-5xl font-semibold text-red-500">4.0.4</h1>
                <p>Trang này hiện không tồn tại</p>
                <p>nhấn đây để quay về home</p>
                <div className="relative my-2 flex h-[30px] w-full flex-col items-center">
                    <div className="absolute right-1/2 h-4 w-[2px] translate-x-1/2 bg-black"></div>
                    <div className="absolute right-1/2 top-[3px] size-3 translate-x-1/2 rotate-45 border-[2px] border-black border-l-transparent border-t-transparent"></div>
                </div>
                <Link tabIndex={-1} to={config.routes.client.home}>
                    <Logo />
                </Link>
            </div>
        </div>
    );
}

export default NotFound;
