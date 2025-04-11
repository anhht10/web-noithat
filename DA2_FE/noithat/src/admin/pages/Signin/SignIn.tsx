import { useGoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import UserService from '~/admin/services/UserService';
import Button from '~/components/Button/Button';
import { GoogleIcon } from '~/components/Icons';
import Input from '~/components/Input/Input';
import Message from '~/components/Message/Message';
import config from '~/config';
import routes from '~/config/routes';
import useMutationHook from '~/hooks/useMutationHook';
import { useAppDispatch } from '~/redux/hooks';
import { updateUser } from '~/redux/slides/userSlide';
import AuthService from '~/services/AuthService';

type DecodedType = {
    [key: string]: any;
};

function SignIn() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [errEmail, setErrEmail] = useState('');
    const [errPass, setErrPass] = useState('');

    const dispatch = useAppDispatch();

    const location = useLocation();
    const navigate = useNavigate();

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const mutation = useMutationHook((data: any) => AuthService.signin(data));
    const mutationGG = useMutationHook((data: any) => AuthService.signingoogleC2(data));

    const { data, isPending, isSuccess } = mutation;
    const { data: dGG, isPending: pGG, isSuccess: sGG } = mutationGG;

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    useEffect(() => {
        if (sGG && dGG) {
            if (dGG.success) {
                if (dGG.data.access_token) {
                    localStorage.setItem('access_token', JSON.stringify(dGG.data.access_token));
                    localStorage.setItem('role', 'admin');
                    const decoded: DecodedType = jwtDecode(dGG.data.access_token);
                    if (decoded?.sub) {
                        handleGetDetailsUser(decoded?.sub);
                    }
                }
            } else {
                setMessage({ type: 'Error', text: 'Login error!' });
                handleShowMessage();
            }
        }
    }, [sGG]);

    useEffect(() => {
        if (isSuccess && data) {
            if (data.success) {
                if (data.data.access_token) {
                    localStorage.setItem('access_token', JSON.stringify(data.data.access_token));
                    localStorage.setItem('role', 'admin');
                    const decoded: DecodedType = jwtDecode(data.data.access_token);
                    if (decoded?.sub) {
                        handleGetDetailsUser(decoded?.sub);
                    }
                }
            } else {
                setMessage({ type: 'Error', text: 'Login error!' });
                handleShowMessage();
                setErrEmail('Email or password is incorret');
                setErrPass('Email or password is incorret');
            }
        }
    }, [isSuccess]);

    const handleGetDetailsUser = async (id: any) => {
        const res = await UserService.getUser(id);

        if (res.success) {
            if (location?.state) {
                navigate(location?.state);
            } else {
                navigate(routes.admin.dashboard);
            }
            dispatch(updateUser({ ...res?.data, authZ: 'admin' }));
        } else {
            setMessage({ type: 'Error', text: 'Authentication!' });
            handleShowMessage();
            setErrEmail('Email or password is incorret');
            setErrPass('Email or password is incorret');
            await AuthService.signout();
            localStorage.clear();
        }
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

            setMessage({ type: 'Error', text: 'Login error!' });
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

    return (
        <div className="relative overflow-hidden px-[2px]">
            <Message data={message} isShow={show} />

            <p className="mb-3 text-[17px]">
                Welcome to <span className="font-semibold text-[#3D5AFF]">My Shop / Admin</span>
            </p>
            <p className="mb-[22px] text-[48px] font-medium leading-[1]">Sign in</p>
            <Input
                htmlFor="email"
                label="Enter your Email address"
                placeholder="Email address"
                tabIndex={1}
                value={email}
                onChange={(e) => {
                    setEmail(e.target.value);
                    setErrEmail('');
                }}
                error={errEmail}
            />

            <div className="mt-[40px]">
                <Input
                    htmlFor="password"
                    label="Enter your Password"
                    placeholder="Password"
                    tabIndex={2}
                    type="password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setErrPass('');
                    }}
                    error={errPass}
                />
            </div>

            <div className="flex flex-col items-end">
                <Link
                    to={''}
                    tabIndex={-1}
                    className="my-[15.5px] text-sm text-[#0341A8] underline-offset-0 transition-all hover:underline hover:underline-offset-4"
                >
                    Forgot Password
                </Link>
                <Button
                    className="block h-12 w-full bg-[#3D5AFF] text-base font-medium hover:bg-[#5e75fb]"
                    onClick={handleSignIn}
                >
                    Sign in
                </Button>
            </div>

            <div className="mt-[22px] flex justify-center">
                <button
                    onClick={() => handleSigninWithGG()}
                    className="flex h-[47px] w-[230px] items-center justify-center rounded-lg bg-[#D3DAFF] hover:bg-[#95a7ff]"
                >
                    <GoogleIcon />
                    <p className="ml-2 font-normal">Sign In with Google</p>
                </button>
            </div>
        </div>
    );
}

export default SignIn;
