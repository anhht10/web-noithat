import { PasteFormatCommand } from 'ckeditor5-premium-features';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import UserService from '~/client/services/UserService';
import Button from '~/components/Button/Button';
import Input from '~/components/Input/Input';
import config from '~/config';
import useMutationHook from '~/hooks/useMutationHook';
import AuthService from '~/services/AuthService';
import { cn } from '~/utils/cn';

function Recover() {
    const verify = sessionStorage.getItem('verify');
    // const [verifyEmail, setVerifyEmail] = useState(verify || '');

    const initialTime = 30;
    const [otp, setOtp] = useState('');
    const [err, setErr] = useState<'email' | 'otp' | 'invalidOtp'>();
    const [newpass, setNewPass] = useState('');
    const [errPass, setErrPass] = useState('');
    const navigate = useNavigate();
    const savedTime = localStorage.getItem('otpTime');
    const [time, setTime] = useState(savedTime !== null && !isNaN(Number(savedTime)) ? Number(savedTime) : initialTime);

    const location = useLocation();

    const queryParams = new URLSearchParams(location.search);

    const searchEmail = queryParams.get('email');

    useEffect(() => {
        localStorage.setItem('otpTime', time + '');
    }, [time]);

    useEffect(() => {
        if (time <= 0) return;

        const intervalId = setInterval(() => {
            setTime((prevTime) => {
                if (prevTime <= 1) {
                    clearInterval(intervalId);
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => clearInterval(intervalId);
    }, [time]);

    const mutation = useMutationHook(
        async (m_data: any) => {
            return await AuthService.sendOtp(m_data);
        },
        {
            onSuccess: async (data: any) => {
                if (data.success) {
                    setTime(initialTime);
                    localStorage.setItem('otpTime', initialTime + '');
                } else {
                    setErr('email');
                }
            },
        },
    );

    const mutation3 = useMutationHook(
        async (m_data: any) => {
            return await UserService.recoverRepass(m_data);
        },
        {
            onSuccess: async (data: any) => {
                if (data.success) {
                    sessionStorage.removeItem('verify');
                    navigate(config.routes.client.signin);
                } else {
                    setErr('otp');
                }
            },
        },
    );

    const mutation2 = useMutationHook(
        async (m_data: any) => {
            return await AuthService.verifyotp(m_data);
        },
        {
            onSuccess: async (data: any) => {
                if (data.success) {
                    mutation3.mutate({
                        email: searchEmail,
                        password: newpass,
                    });
                } else {
                    setErr('otp');
                }
            },
        },
    );

    const { isPending } = mutation;

    const { isPending: isPending2 } = mutation2;
    const { isPending: isPending3 } = mutation3;

    const handle = () => {
        if (otp && otp.trim().length > 0 && otp.trim().length === 6) {
            if (verify && searchEmail) {
                if (verify === searchEmail) {
                    if (newpass.trim().length > 0 && newpass.trim().length >= 10) {
                        mutation2.mutate({
                            otp,
                            email: searchEmail,
                        });
                    } else {
                        setErrPass('Password must be more than 10 character!');
                    }
                } else {
                    setErr('otp');
                }
            } else {
                setErr('otp');
            }
        } else {
            setErr('invalidOtp');
        }
    };

    const handleSendOTP = () => {
        if (verify && searchEmail) {
            if (verify === searchEmail) {
                if (searchEmail.trim().length > 0) {
                    mutation.mutate({
                        email: searchEmail,
                        action: 'reset_password',
                    });
                } else {
                    setErr('email');
                }
            } else {
                setErr('email');
            }
        } else {
            setErr('email');
        }
    };

    return (
        <>
            <div className="relative overflow-hidden px-[2px]">
                <div className="mb-4 flex items-center">
                    <h1 className="text-[22px] font-medium">Enter OTP code</h1>
                    {isPending ||
                        isPending2 ||
                        (isPending3 && (
                            <i
                                className={cn(
                                    'flex items-center p-2',
                                    'before:inset-0 before:animate-spin-fast before:rounded-full before:border-4 before:border-y-transparent before:border-l-[#007bffab] before:border-r-[#456fe7] before:border-t-transparent before:content-[""]',
                                )}
                            ></i>
                        ))}
                </div>
                <div className="my-2 flex items-center justify-center text-xs text-[#4285f4]">
                    <div className="h-[0.5px] w-[100%] bg-[#c5c5c5]"></div>
                </div>
                {err === 'email' ? (
                    <div className="border border-red-500 px-3 py-3">
                        <p className="mb-2 font-medium">No search results</p>
                        <p>Your search did not return any results. Please try again with other information.</p>
                    </div>
                ) : err === 'otp' ? (
                    <div className="border border-red-500 px-3 py-3">
                        <p className="mb-2 font-medium">Invalid OTP or email.</p>
                        <p>Your OTP may have expired or cannot be used for this email.</p>
                    </div>
                ) : err === 'invalidOtp' ? (
                    <div className="border border-red-500 px-3 py-3">
                        <p className="font-medium">Invalid OTP</p>
                    </div>
                ) : null}
                <p className="mb-3 mt-4 text-[18px] leading-[1]">Nhập mã</p>
                <Input
                    value={otp}
                    onChange={(e) => {
                        setOtp(e.target.value);
                    }}
                    className={{
                        label: 'mt-[9px] text-base',
                        input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                    }}
                    placeholder="OTP"
                />

                {searchEmail && verify && searchEmail === verify && (
                    <p className="mt-3 text-[12px]">Chúng tôi đã gửi mã cho bạn đến: {searchEmail}</p>
                )}

                <Input
                    value={newpass}
                    label=""
                    type="password"
                    onChange={(e) => {
                        setNewPass(e.target.value);
                        setErrPass('');
                    }}
                    className={{
                        label: 'mt-[12px] text-base',
                        input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                    }}
                    placeholder="New password"
                />
                {errPass && <p className="mt-3 text-[14px] text-red-500">{errPass}</p>}
                <div className="my-5 flex items-center justify-center text-xs text-[#4285f4]">
                    <div className="h-[0.5px] w-[100%] bg-[#c5c5c5]"></div>
                </div>
                <div className="flex justify-between">
                    <Button
                        onClick={() => {
                            if (time <= 0 && !isPending) {
                                handleSendOTP();
                            }
                        }}
                        className={cn('flex items-center justify-center text-[14px] text-[#206cff]', {
                            'text-[#333]': time > 0,
                        })}
                    >
                        Gửi lại mã {time > 0 && `sau ${time}s`}{' '}
                        {isPending && (
                            <i
                                className={cn(
                                    'flex p-2',
                                    'before:inset-0 before:animate-spin-fast before:rounded-full before:border-4 before:border-y-transparent before:border-l-[#007bffab] before:border-r-[#456fe7] before:border-t-transparent before:content-[""]',
                                )}
                            ></i>
                        )}
                    </Button>
                    <div>
                        <Button onClick={() => {}} className="mr-2 bg-[#abababfe] p-[6px_20px] text-base font-medium">
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                if (!isPending3 && !isPending2) {
                                    handle();
                                }
                            }}
                            className="p-[6px_20px] text-base font-medium"
                            primary
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Recover;
