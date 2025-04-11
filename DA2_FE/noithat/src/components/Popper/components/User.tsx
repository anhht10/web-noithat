import { memo } from 'react';
import { Link } from 'react-router-dom';
import Button from '~/components/Button/Button';
import { Login, Logout } from '~/components/Icons';
import Image from '~/components/Image';
import config from '~/config';
import { useAppDispatch } from '~/redux/hooks';
import { resetUser, UserState } from '~/redux/slides/userSlide';
import AuthService from '~/services/AuthService';
import { buildImageUrl } from '~/utils/function';

interface Props {
    hadLogin?: boolean;
    data?: UserState;
}
function User({ hadLogin = false, data }: Props) {
    const dispatch = useAppDispatch();

    const handleLogout = async () => {
        await AuthService.signout();
        dispatch(resetUser());
        localStorage.clear();
        window.location.reload();
    };

    return hadLogin ? (
        <div className="w-[300px]">
            <div className="mt-2 flex border-b px-5 pb-3">
                <div className="mr-3 size-[44px]">
                    <Image
                        className="shrink-0 rounded-full"
                        src={data?.avatar ? buildImageUrl(data?.avatar) : data?.avatar}
                    />
                </div>
                <div>
                    <h1 className="text-[20px] font-semibold text-[#4d4d4d]">{data?.name}</h1>
                    <Link
                        tabIndex={-1}
                        to={'/'}
                        className="text-base text-[#206affc5] underline-offset-0 transition-all hover:underline hover:underline-offset-4"
                    >
                        {data?.email}
                    </Link>
                </div>
            </div>
            <div className="pt-2">
                <Button
                    className="flex h-[45px] w-full items-center rounded-[0] bg-white font-[450] text-[#4d4d4d] hover:bg-[#ffe5be9a]"
                    primary
                >
                    Language
                </Button>
                <Button
                    onClick={handleLogout}
                    className="flex h-[45px] w-full items-center rounded-[0] bg-white font-[450] text-[#4d4d4d] hover:bg-[#ffe5be9a]"
                    primary
                >
                    <Logout className="size-[17px]" />
                    <span className="ml-2 mt-[2px]">Sign out</span>
                </Button>
            </div>
        </div>
    ) : (
        <div className="w-[300px]">
            <Button
                className="flex h-[45px] w-full items-center rounded-[0] bg-white font-[450] text-[#4d4d4d] hover:bg-[#ffe5be9a]"
                primary
            >
                Language
            </Button>
            <Button
                to={config.routes.client.signin}
                className="flex h-[45px] w-full items-center rounded-[0] bg-white font-[450] text-[#4d4d4d] hover:bg-[#ffe5be9a]"
                primary
            >
                <Login className="size-[17px]" />
                <span className="ml-2 mt-[2px]">Sign in</span>
            </Button>
        </div>
    );
}

export default memo(User);
