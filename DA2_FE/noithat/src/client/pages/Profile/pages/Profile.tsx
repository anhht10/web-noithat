import { Link } from 'react-router-dom';
import config from '~/config';
import Banner from '~/client/components/Banner/Banner';
import { images } from '~/assets/images';
import Sidebar from '../components/Sidebar/Sidebar';
import Nav from '../components/Sidebar/Nav';
import Image from '~/components/Image';
import Input from '~/components/Input/Input';
import { useEffect, useState } from 'react';
import { useAppSelector } from '~/redux/hooks';
import { FacebookIcon, GoogleIcon, UserIcon } from '~/components/Icons';
import { buildImageUrl } from '~/utils/function';

function Profile() {
    const user = useAppSelector((state) => state.user);
    const [avatar, setAvatar] = useState({ url: null, id: '', preview: '' });
    const [name, setName] = useState<string>('');
    const [gmail, setGmail] = useState<string>('');
    const [mobile, setMobile] = useState<string>('');
    const [google, setGoogle] = useState<string>('');
    const [facebook, setFacebook] = useState<string>('');

    useEffect(() => {
        if (!!user.id) {
            setName(user.name);
            setGmail(user.email);
            setMobile(user.mobile);

            setGoogle(user.google_id);
            setFacebook(user.facebook_id);

            if (!!user.avatar) {
                setAvatar({ url: null, id: user.avatar, preview: buildImageUrl(user.avatar) });
            }
        }
    }, [user]);
    const handleChangImage = async (e: any) => {
        if (e.target.files[0]) {
            setAvatar((pre) => {
                return { ...pre, preview: URL.createObjectURL(e.target.files[0]), url: e.target.files[0] };
            });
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
                            <span className="font-normal text-[#f1a12d]">/ me</span>
                        </p>
                    </div>
                </div>
            </div>
            <div className="mx-auto flex max-w-max-w-content px-3 pb-[50px] pt-4">
                <Sidebar>
                    <Nav></Nav>
                </Sidebar>
                <section className="ml-[28px] flex flex-1 border border-[#E2E7F1]">
                    <div className="border-r border-r-[#E2E7F1] px-7 py-3">
                        <header className="mb-3 bg-white/90 px-2 py-2 text-[#595959] backdrop-blur-sm">
                            <h3 className="text-xl">Thông tin cá nhân</h3>
                        </header>
                        <div>
                            <div className="flex w-[515px] pr-4">
                                <label className="mr-12 flex size-[110px] shrink-0 items-center justify-center rounded-full border border-[#91c3ffb5] bg-[#2566ff24]">
                                    {!!avatar.preview ? (
                                        <Image className="rounded-full" src={avatar.preview} />
                                    ) : (
                                        <UserIcon className="size-7/12 text-blue-700" />
                                    )}
                                    <input hidden type="file" id="user_avatar" onChange={handleChangImage} />
                                </label>
                                <div className="flex-1">
                                    <Input
                                        className={{
                                            label: 'text-base font-[330]',
                                            input: 'mb-4 mt-1 w-full p-[8px_8px_8px_10px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Họ và Tên"
                                        placeholder="Họ và Tên"
                                        value={name}
                                        onChange={(e) => {
                                            setName(e.target.value);
                                        }}
                                    />
                                    <Input
                                        className={{
                                            label: 'text-base font-[330]',
                                            input: 'mt-1 w-full p-[8px_8px_8px_10px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Nickname"
                                        placeholder="Nickname"
                                        // value={''}
                                        // onChange={() => {
                                        //     setName(name);
                                        // }}
                                    />
                                </div>
                            </div>
                            <div className="my-3 h-[1px] w-full bg-[#efefef]"></div>
                            <div>
                                <div className="mb-3 bg-white/90 px-2 text-[#595959] backdrop-blur-sm">
                                    <h3 className="text-lg">Điện thoại và Email</h3>
                                </div>
                                <div className="flex w-full px-2 *:mx-1 *:flex-1">
                                    <Input
                                        className={{
                                            label: 'text-base font-[330]',
                                            input: 'mb-4 mt-1 w-full p-[8px_8px_8px_10px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Email"
                                        placeholder="Email"
                                        value={gmail}
                                        onChange={(e) => {
                                            setGmail(e.target.value);
                                        }}
                                    />
                                    <Input
                                        className={{
                                            label: 'text-base font-[330]',
                                            input: 'mt-1 w-full p-[8px_8px_8px_10px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                        }}
                                        label="Số điện thoại"
                                        placeholder="Số điện thoại"
                                        value={mobile}
                                        onChange={(e) => {
                                            setMobile(e.target.value);
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-full px-7 py-3">
                        <div>
                            <div className="mb-3 bg-white/90 px-2 text-[#595959] backdrop-blur-sm">
                                <h3 className="text-lg">Bảo mật</h3>
                            </div>
                            <div className="w-full px-2">
                                <div className="flex items-center justify-between">
                                    <span>Thiết lập mật khấu</span>
                                    <Link
                                        to={''}
                                        className="ml-auto rounded-[6px] border border-blue-400 p-1 text-sm text-blue-700"
                                    >
                                        Cập nhật
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className="my-5 h-[1px] w-full bg-[#efefef]"></div>

                        <div>
                            <div className="mb-3 bg-white/90 px-2 text-[#595959] backdrop-blur-sm">
                                <h3 className="text-lg">Liên kết mạng xã hội</h3>
                            </div>
                            <div className="w-full px-2">
                                <div className="flex items-center justify-between">
                                    <p className="flex items-center">
                                        <GoogleIcon className="mr-2 size-[18px]" />{' '}
                                        <span className="mt-1">Thiết lập liên kết</span>
                                    </p>
                                    {!google ? (
                                        <Link
                                            to={''}
                                            className="ml-auto rounded-[6px] border border-blue-400 p-1 text-sm text-blue-700"
                                        >
                                            Liên kết
                                        </Link>
                                    ) : (
                                        <div className="ml-auto rounded-[6px] border border-[#E2E7F1] bg-[#eff2f9] px-[5px] py-1 text-sm text-blue-700">
                                            Đã liên kết
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 w-full px-2">
                                <div className="flex items-center justify-between">
                                    <p className="flex items-center">
                                        <FacebookIcon className="mr-2 size-[20px]" />{' '}
                                        <span className="mt-1">Thiết lập liên kết</span>
                                    </p>
                                    {!facebook ? (
                                        <Link
                                            to={''}
                                            className="ml-auto rounded-[6px] border border-blue-400 p-1 text-sm text-blue-700"
                                        >
                                            Liên kết
                                        </Link>
                                    ) : (
                                        <div className="ml-auto rounded-[6px] border border-[#E2E7F1] bg-[#eff2f9] px-[5px] py-1 text-sm text-blue-700">
                                            Đã liên kết
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="my-5 h-[1px] w-full bg-[#efefef]"></div>
                        <div>
                            <div className="w-full px-2">
                                <div className="flex items-center justify-between">
                                    <span>Xóa tài khoản</span>
                                    <Link
                                        to={''}
                                        className="ml-auto rounded-[6px] border border-blue-400 px-3 py-1 text-sm text-blue-700"
                                    >
                                        Xóa
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

export default Profile;
