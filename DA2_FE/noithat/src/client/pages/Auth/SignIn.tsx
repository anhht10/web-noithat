import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '~/utils/cn';
import GoogleIcon from '~/components/Icons/GoogleIcon';
import config from '~/config';
import Button from '~/components/Button/Button';
import { AppleIcon, FacebookIcon } from '~/components/Icons';
import Input from '~/components/Input/Input';
import { useEffect, useState } from 'react';
import Message from '~/components/Message/Message';
import useMutationHook from '~/hooks/useMutationHook';
import AuthService from '~/services/AuthService';
import { jwtDecode } from 'jwt-decode';
import { useAppDispatch } from '~/redux/hooks';
import UserService from '~/client/services/UserService';
import { updateUser } from '~/redux/slides/userSlide';
import { GoogleLogin, useGoogleLogin } from '@react-oauth/google';

type DecodedType = {
    [key: string]: any;
};

function SignIn() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errEmail, setErrEmail] = useState('');
    const [errPass, setErrPass] = useState('');

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const location = useLocation();
    const navigate = useNavigate();

    const dispatch = useAppDispatch();

    const mutation = useMutationHook((data: any) => AuthService.signin(data));
    const mutationGG = useMutationHook((data: any) => AuthService.signingoogleC1(data));

    const { data, isPending } = mutation;
    const { data: dataGG, isPending: isPendingGG } = mutationGG;

    useEffect(() => {
        if (data || dataGG) {
            const d = !!data ? data : dataGG;
            if (d.success) {
                if (d.data.access_token) {
                    localStorage.setItem('access_token', JSON.stringify(d.data.access_token));
                    localStorage.setItem('role', 'client');

                    const decoded: DecodedType = jwtDecode(d.data.access_token);
                    if (decoded?.sub) {
                        handleGetDetailsUser(decoded?.sub);
                    }
                }
            } else {
                setErrEmail('Email or password is incorret');
                setErrPass('Email or password is incorret');
                setMessage({ type: 'Warring', text: 'Sign up error!' });

                handleShowMessage();
            }
        }
    }, [isPending, isPendingGG]);

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleSignIn = () => {
        if (email.trim().length > 0 && password.trim().length > 0) {
            mutation.mutate({
                email,
                password,
            });
        } else {
            if (email.trim().length <= 0) {
                setErrEmail('email is empty');
            }

            if (password.trim().length <= 0) {
                setErrPass('password is empty');
            }

            setMessage({ type: 'Warring', text: 'Sign up error!' });

            handleShowMessage();
        }
    };

    const handleSigninWithGG = useGoogleLogin({
        onSuccess: async (codeResponse: any) => {
            try {
                mutationGG.mutate({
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
                    No Account ? <br />{' '}
                    <Link
                        tabIndex={-1}
                        to={config.routes.client.signup}
                        className={cn(
                            'text-primary underline-offset-0 transition-all',
                            'hover:text-[#206cff] hover:underline hover:underline-offset-4',
                        )}
                    >
                        Sign up
                    </Link>
                </p>
            </div>
            <p className="mb-12 text-[48px] font-medium leading-[1]">Sign in</p>
            <Input
                value={email}
                error={errEmail}
                onChange={(e) => {
                    setEmail(e.target.value);
                    setErrEmail('');
                }}
                label="Enter your username or email address"
                className={{
                    label: 'mt-[9px] text-base',
                    input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                }}
                placeholder="Email address"
            />
            <Input
                value={password}
                error={errPass}
                onChange={(e) => {
                    setPassword(e.target.value);
                    setErrPass('');
                }}
                label="Enter your password"
                className={{
                    label: 'mt-[52px] text-base',
                    input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                }}
                placeholder="Password"
                type="password"
            />
            {/* <label htmlFor="user_name">
                <p className="text-base">Enter your username or email address</p>
                <input
                    id="user_name"
                    type="text"
                    className={cn(
                        'w-full rounded-lg bg-white p-[14px_13px_14px_20px] text-sm outline-none outline-offset-0',
                        'hover:outline hover:outline-1 hover:outline-blue-300',
                        'focus:outline focus:outline-2 focus:-outline-offset-1 focus:outline-blue-300',
                    )}
                    tabIndex={1}
                    placeholder="Username or email address"
                />
            </label>
            <label htmlFor="password" className="">
                <p className="mt-[52px] text-base">Enter your Password</p>
                <input
                    id="password"
                    type="password"
                    className={cn(
                        'w-full rounded-lg bg-white p-[14px_13px_14px_20px] text-sm outline-none outline-offset-0',
                        'hover:outline hover:outline-1 hover:outline-blue-300',
                        'focus:outline focus:outline-2 focus:-outline-offset-1 focus:outline-blue-300',
                    )}
                    tabIndex={1}
                    placeholder="Username or email address"
                />
            </label> */}
            <div className="flex flex-col items-end">
                <Link
                    to={config.routes.client.identify}
                    className="my-5 text-xs text-[#4285F4] underline-offset-0 transition-all hover:text-[#206cff] hover:underline hover:underline-offset-4"
                >
                    Forgot Password
                </Link>
                <Button onClick={handleSignIn} className="p-[10.5px_23%] text-base font-medium" primary>
                    Sign in
                </Button>
            </div>
            <div className="my-8 flex items-center justify-center text-xs text-[#4285f4]">
                <div className="mr-4 h-[0.5px] w-[45%] bg-[#699ef3]"></div>
                OR
                <div className="ml-4 h-[0.3px] w-[45%] bg-[#699ef3]"></div>
            </div>
            {/* <GoogleLogin
                onSuccess={async (c) => {
                    const u = await AuthService.signingoogleC1({ token: c.credential });
                    console.log('user', u);
                }}
            ></GoogleLogin> */}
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

export default SignIn;
