import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '~/utils/cn';
import GoogleIcon from '~/components/Icons/GoogleIcon';
import FacebookIcon from '~/components/Icons/FacebookIcon';
import AppleIcon from '~/components/Icons/AppleIcon';
import config from '~/config';
import Button from '~/components/Button/Button';
import { useEffect, useState } from 'react';
import useMutationHook from '~/hooks/useMutationHook';
import AuthService from '~/services/AuthService';
import Input from '~/components/Input/Input';
import Message from '~/components/Message/Message';
import { jwtDecode } from 'jwt-decode';
import UserService from '~/client/services/UserService';
import { useAppDispatch } from '~/redux/hooks';
import { updateUser } from '~/redux/slides/userSlide';
import { useGoogleLogin } from '@react-oauth/google';

type DecodedType = {
    [key: string]: any;
};

function SignUp() {
    const reg = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setconfirm] = useState('');
    const [errName, setErrName] = useState('');
    const [errEmail, setErrEmail] = useState('');
    const [errPass, setErrPass] = useState('');
    const [errConfirm, setErrConFirm] = useState('');

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const mutateSignup = useMutationHook((data: any) => AuthService.signup(data));
    const mutateSignin = useMutationHook((data: any) => AuthService.signin(data));
    const mutationSignGG = useMutationHook((data: any) => AuthService.signingoogleC1(data));

    const { data: signup, isPending: supending } = mutateSignup;
    const { data: signin, isPending: sipending } = mutateSignin;
    const { data: dataGG, isPending: isPendingGG } = mutationSignGG;

    const location = useLocation();
    const navigate = useNavigate();

    const dispatch = useAppDispatch();

    useEffect(() => {
        if (signup) {
            if (!signup.success) {
                if (typeof signup.data === 'object' && 'email' in signup.data) {
                    setErrEmail(signup.data.email);

                    setMessage({ type: 'Warring', text: 'Gmail này đã tồn tại' });
                    handleShowMessage();
                }
            } else {
                // setMessage({ type: 'Success', text: 'Đăng ký thành công' });
                // handleShowMessage();
                // setTimeout(() => {
                // }, 1500)
                mutateSignin.mutate({
                    email,
                    password,
                });
            }
        }
    }, [supending]);

    useEffect(() => {
        if (signin || dataGG) {
            const d = !!signin ? signin : dataGG;
            if (d.success) {
                if (d.data.access_token) {
                    localStorage.setItem('access_token', JSON.stringify(d.data.access_token));
                    localStorage.setItem('role', 'client');
                    const decoded: DecodedType = jwtDecode(d.data.access_token);
                    if (decoded?.sub) {
                        handleGetDetailsUser(decoded?.sub);
                    }
                }
            }
        }
    }, [sipending, isPendingGG]);

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleRegister = async () => {
        if (name.trim().length > 0 && email.trim().length > 0 && password.trim().length > 0) {
            if (reg.test(email)) {
                if (password.trim().length >= 10) {
                    if (password === confirm) {
                        mutateSignup.mutate({ name, password, password_confirmation: confirm, email });
                    } else {
                        setErrConFirm('Password is incorrect!');
                        setMessage({ type: 'Warring', text: 'Password is incorrect!' });

                        handleShowMessage();
                    }
                } else {
                    setErrPass('Password must be more than 10 character!');
                    setMessage({ type: 'Warring', text: 'Password must be more than 10 character!' });

                    handleShowMessage();
                }
            } else {
                setErrEmail('This is not an email!');

                setMessage({ type: 'Warring', text: 'Email is incorrect' });
                handleShowMessage();
            }
        } else {
            if (name.trim().length == 0) {
                setErrName('Name is empty!');
            }
            if (email.trim().length == 0) {
                setErrEmail('Email is empty');
            }
            if (password.trim().length == 0) {
                setErrEmail('Password is empty');
            }

            setMessage({ type: 'Warring', text: 'Sign up error!' });

            handleShowMessage();
        }
    };

    const handleSigninWithGG = useGoogleLogin({
        onSuccess: async (codeResponse: any) => {
            try {
                mutationSignGG.mutate({
                    access_token: codeResponse.access_token,
                });
            } catch (error: any) {
                return error?.response?.data;
            }
        },
    });

    const handleGetDetailsUser = async (id: any) => {
        const res = await UserService.getUser(id);

        if (res.success) {
            if (location?.state) {
                navigate(location?.state);
            } else {
                navigate(config.routes.client.home);
            }

            dispatch(updateUser({ ...res?.data, authZ: 'client' }));
        } else {
            localStorage.clear();
        }
    };

    return (
        <div className="relative overflow-hidden px-[2px]">
            <Message data={message} isShow={show} />
            <div className="flex justify-between">
                <p className="text-[17px]">
                    Welcome to <span className="font-semibold text-primary">My Shop</span>
                </p>
                <p className="mt-1 text-xs text-[#8D8D8D]">
                    Have an account ? <br />
                    <Link
                        tabIndex={-1}
                        to={config.routes.client.signin}
                        className={cn(
                            'text-primary underline-offset-0 transition-all',
                            'hover:text-[#206cff] hover:underline hover:underline-offset-4',
                        )}
                    >
                        Sign in
                    </Link>
                </p>
            </div>
            <p className="mb-2 text-[48px] font-medium leading-[1]">Sign up</p>

            <Input
                value={name}
                error={errName}
                onChange={(e) => {
                    setName(e.target.value);
                    setErrName('');
                }}
                label="Enter your name"
                className={{
                    label: 'mt-[9px] text-base',
                    input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                }}
                placeholder="Your name"
            />
            <Input
                value={email}
                error={errEmail}
                onChange={(e) => {
                    setEmail(e.target.value);
                    setErrEmail('');
                }}
                label="Enter your email address"
                className={{
                    label: 'mt-[9px] text-base',
                    input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                }}
                placeholder="Your email address"
            />

            <Input
                value={password}
                error={errPass}
                onChange={(e) => {
                    setPassword(e.target.value);
                    setErrPass('');
                }}
                type="password"
                label="Enter your password"
                className={{
                    label: 'mt-[9px] text-base',
                    input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                }}
                placeholder="Password"
            />
            <Input
                value={confirm}
                error={errConfirm}
                onChange={(e) => {
                    setErrConFirm('');
                    setconfirm(e.target.value);
                }}
                type="password"
                label="Re-password"
                className={{
                    label: 'mt-[9px] text-base',
                    input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                }}
                placeholder="Password"
            />

            <div className="flex flex-col items-end">
                <Button onClick={handleRegister} className="mt-4 p-[10.5px_23%] text-base font-medium" primary>
                    Sign up
                </Button>
            </div>
            <div className="my-3 flex items-center justify-center text-xs text-[#4285f4]">
                <div className="mr-4 h-[0.5px] w-[45%] bg-[#699ef3]"></div>
                OR
                <div className="ml-4 h-[0.3px] w-[45%] bg-[#699ef3]"></div>
            </div>
            <div className="flex justify-center *:*:m-auto *:mx-2 *:size-11 *:rounded-lg *:bg-[#F6F6F6]">
                <button onClick={() => handleSigninWithGG()} className="hover:bg-[#FFF4E3]">
                    <GoogleIcon />
                </button>
                <button className="hover:bg-[#FFF4E3]">
                    <FacebookIcon />
                </button>
                <button className="hover:bg-[#FFF4E3]">
                    <AppleIcon />
                </button>
            </div>
        </div>
    );
}

export default SignUp;
