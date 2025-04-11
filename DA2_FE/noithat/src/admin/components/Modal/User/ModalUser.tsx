import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import UserService from '~/admin/services/UserService';
import Button from '~/components/Button/Button';
import Image from '~/components/Image';
import Input from '~/components/Input/Input';
import Message from '~/components/Message/Message';
import useMutationHook from '~/hooks/useMutationHook';
import Clound from '~/services/Clound';
import { buildImageUrl } from '~/utils/function';

interface Data {
    data?: {
        id?: string;
        avatar: string;
        name: string;
        email: string;
        mobile?: string;
        password: string;
        address?: string;
        city?: string;
        country?: string;
    };
}

interface Props extends Data {
    type?: 'update' | 'create';
    onHandle?: () => void;
}

function ModalUser({ type = 'create', onHandle, data }: Props) {
    const reg = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/;

    const [name, setName] = useState(!!data?.name ? data.name : '');
    const [email, setEmail] = useState(!!data?.email ? data.email : '');
    const [avatar, setAvatar] = useState({
        preView: !!data?.avatar ? buildImageUrl(data.avatar) : '',
        url: null,
    });
    const [password, setPassword] = useState(!!data?.password ? data?.password : '');
    const [mobile, setMobile] = useState(!!data?.mobile ? data?.mobile : '');
    const [address, setAddress] = useState(!!data?.address ? data?.address : '');
    const [country, setCountry] = useState(!!data?.country ? data?.country : '');
    const [city, setCity] = useState(!!data?.city ? data?.city : '');

    const [errName, setErrName] = useState('');
    const [errEmail, setErrEmail] = useState('');
    const [errPass, setErrPass] = useState('');

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const queryClient = useQueryClient();
    const mutation = useMutationHook(
        async (mutationData: any) => {
            if (type === 'create') {
                return await UserService.createUser(mutationData);
            } else {
                return await UserService.updateUser(data?.id, mutationData);
            }
        },
        {
            onSuccess: async () => {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-users'] });
                await queryClient.invalidateQueries({ queryKey: ['admin-get-user-detal'] });
            },
        },
    );

    const { data: mutateData } = mutation;

    useEffect(() => {
        if (mutateData) {
            if (!mutateData.success) {
                if (typeof mutateData.data === 'object' && 'email' in mutateData.data) {
                    setErrEmail(mutateData.data.email);

                    setMessage({ type: 'Warring', text: 'Gmail này đã tồn tại' });
                    setShow(true);

                    setTimeout(() => {
                        setShow(false);
                        setMessage({ text: '' });
                    }, 1000);
                }
            } else {
                if (type === 'create') {
                    setName('');
                    setPassword('');
                    setEmail('');
                    setMobile('');
                    setAddress('');
                    setCity('');
                    setCountry('');
                    setAvatar({ url: null, preView: '' });
                    setMessage({ type: 'Success', text: 'Tạo người dùng thành công' });
                } else {
                    setMessage({ type: 'Success', text: 'Cập nhật người dùng thành công' });
                }

                setShow(true);

                setTimeout(() => {
                    setShow(false);
                    setMessage({ text: '' });
                }, 1000);
            }
        }
    }, [mutateData]);

    const handleChangImage = async (e: any) => {
        if (e.target.files[0]) {
            setAvatar((pre) => {
                return { ...pre, preView: URL.createObjectURL(e.target.files[0]), url: e.target.files[0] };
            });
        }
    };

    const onAction = async () => {
        if (name.trim().length > 0 && email.trim().length > 0) {
            if (type === 'create') {
                if (password.trim().length > 0) {
                    if (reg.test(email) && password.trim().length >= 10) {
                        const formData = new FormData();

                        let imageUpload;
                        if (avatar.url) {
                            formData.append('file', avatar.url);
                            formData.append('upload_preset', 'da2-web');

                            imageUpload = (await Clound.uploadImage(formData)).public_id;
                        }

                        const dud: any = {
                            name: name.trim(),
                            email: email.trim(),
                            password: password.trim(),
                        };
                        if (imageUpload) {
                            dud.avatar = imageUpload;
                        }
                        mutation.mutate(dud);
                    } else {
                        if (!reg.test(email)) {
                            setErrEmail('This is not an email');
                        }

                        if (password.trim().length < 10) {
                            setErrPass('Password should be more than 10 characters');
                        }

                        setMessage({ type: 'Error', text: 'Tạo người dùng thất bại' });

                        setShow(true);

                        setTimeout(() => {
                            setShow(false);
                            setMessage({ text: '' });
                        }, 1000);
                    }
                } else {
                    setErrPass('Password is empty');

                    setMessage({ type: 'Error', text: 'Tạo người dùng thất bại' });

                    setShow(true);

                    setTimeout(() => {
                        setShow(false);
                        setMessage({ text: '' });
                    }, 1000);
                }
            } else {
                if (reg.test(email) && (password.length >= 10 || password.length == 0)) {
                    const formData = new FormData();

                    let imageUpload;
                    if (avatar.url) {
                        formData.append('file', avatar.url);
                        formData.append('upload_preset', 'da2-web');

                        imageUpload = (await Clound.uploadImage(formData)).public_id;
                    }
                    const dud: any = {
                        name: name.trim(),
                        email: email.trim(),
                    };
                    if (imageUpload) {
                        dud.avatar = imageUpload;
                    }

                    if (password) {
                        dud.password = password.trim();
                    }
                    mutation.mutate(dud);
                } else {
                    if (!reg.test(email)) {
                        setErrEmail('This is not an email');
                    }

                    if (password.trim().length < 10) {
                        setErrPass('Password should be more than 10 characters');
                    }

                    setMessage({ type: 'Error', text: 'cập nhật người dùng thất bại' });

                    setShow(true);

                    setTimeout(() => {
                        setShow(false);
                        setMessage({ text: '' });
                    }, 1000);
                }
            }
        } else {
            if (name.trim().length <= 0) {
                setErrName('Name is empty');
            }

            if (email.trim().length <= 0) {
                setErrEmail('Email is empty');
            }

            if (type === 'create') {
                if (password.trim().length <= 0) {
                    setErrPass('Password is empty');
                }
            }

            setMessage({ type: 'Error', text: 'Thất bại' });

            setShow(true);

            setTimeout(() => {
                setShow(false);
                setMessage({ text: '' });
            }, 1000);
        }
    };

    return (
        <div className="relative flex h-[600px] w-[1100px] overflow-hidden px-8">
            <Message isShow={show} data={message} />
            <div className="my-auto flex-1">
                <div className="flex w-full">
                    <div className="mr-[7px] flex-1">
                        <Input
                            tabIndex={1}
                            error={errName}
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                setErrName('');
                            }}
                            className={{
                                label: 'font-light',
                                input: 'mt-[4px] p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                            }}
                            label="User name"
                            placeholder="User name"
                        />
                        <div className="mt-[13px]">
                            <Input
                                tabIndex={2}
                                value={mobile}
                                onChange={(e) => {
                                    setMobile(e.target.value);
                                }}
                                className={{
                                    label: 'font-light',
                                    input: 'mt-[4px] p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                }}
                                label="Mobile"
                                placeholder="Mobile"
                            />
                        </div>
                    </div>
                    <div className="ml-[7px] flex-1">
                        <Input
                            tabIndex={3}
                            value={email}
                            error={errEmail}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setErrEmail('');
                            }}
                            className={{
                                label: 'font-light',
                                input: 'mt-[4px] p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                            }}
                            label="Email Address"
                            placeholder="Email Address"
                        />
                        <div className="mt-[13px]">
                            <Input
                                tabIndex={4}
                                value={password}
                                error={errPass}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setErrPass('');
                                }}
                                className={{
                                    label: 'font-light',
                                    input: 'mt-[4px] p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                                }}
                                type="password"
                                label="Password"
                                placeholder={
                                    type === 'update' ? '.........................................' : 'Password'
                                }
                            />
                        </div>
                    </div>
                </div>
                <div className="mt-[13px]">
                    <Input
                        tabIndex={5}
                        value={address}
                        onChange={(e) => {
                            setAddress(e.target.value);
                        }}
                        className={{
                            label: 'font-light',
                            input: 'mt-[4px] p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                        }}
                        label="Address"
                        placeholder="Address"
                    />
                </div>
                <div className="mt-[13px] flex">
                    <div className="mr-[7px] flex-1">
                        <Input
                            tabIndex={6}
                            value={city}
                            onChange={(e) => {
                                setCity(e.target.value);
                            }}
                            className={{
                                label: 'font-light',
                                input: 'mt-[4px] p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                            }}
                            label="City"
                            placeholder="City"
                        />
                    </div>
                    <div className="ml-[7px] flex-1">
                        <Input
                            tabIndex={7}
                            value={country}
                            onChange={(e) => {
                                setCountry(e.target.value);
                            }}
                            className={{
                                label: 'font-light',
                                input: 'mt-[4px] p-[12px_13px_12px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                            }}
                            label="Country"
                            placeholder="Country"
                        />
                    </div>
                </div>
            </div>
            <div className="my-[52px] ml-[40px] flex w-[300px] flex-col items-center bg-[#F5F7FA] text-[18px] text-black *:my-[6px]">
                <label htmlFor="user_avatar">
                    {!!avatar.preView ? (
                        <Image className="!mt-[30px] size-[150px] rounded-full" src={avatar.preView} />
                    ) : (
                        <div className="mt-[30px] flex size-[150px] rounded-full border border-dashed border-[#2876FC]">
                            <p className="m-auto">Avatar</p>
                        </div>
                    )}
                </label>
                <h3 className="!text-[20px] font-medium">{name}</h3>
                <p className="font-normal text-[#2876FC]">+84 {mobile}</p>
                <p className="font-medium text-[#2876FC]">{email}</p>
                <p className="flex w-full items-center justify-center font-normal">
                    <span className="ml-auto mr-3">{country}</span>
                    <span className="ml-3 mr-auto">{city}</span>
                </p>
                <p className="font-normal">{address}</p>
                <div className="flex flex-1">
                    <Button primary className="mt-auto h-10 w-28 rounded-[0] text-[16px]" onClick={onAction}>
                        Done
                    </Button>
                </div>
            </div>
            <input hidden type="file" id="user_avatar" onChange={handleChangImage} />
        </div>
    );
}

export default ModalUser;
