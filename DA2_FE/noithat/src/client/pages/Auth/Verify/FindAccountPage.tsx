import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '~/components/Button/Button';
import Input from '~/components/Input/Input';
import config from '~/config';
import useMutationHook from '~/hooks/useMutationHook';
import AuthService from '~/services/AuthService';
import { cn } from '~/utils/cn';
import ReCAPTCHA from 'react-google-recaptcha';
import { useAppDispatch } from '~/redux/hooks';
import { updateVerify } from '~/redux/slides/verifySlide';

function FindAccount() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [email, setEmail] = useState('');
    const [errEmail, setErrEmail] = useState(false);
    const [verify, setVerify] = useState(false);

    const mutation = useMutationHook(
        async (m_data: any) => {
            return await AuthService.sendOtp(m_data);
        },
        {
            onSuccess: async (data: any) => {
                if (data.success) {
                    const em = encodeURIComponent(email);
                    localStorage.setItem('otpTime', 30 + '');
                    sessionStorage.setItem('verify', email);
                    navigate(`${config.routes.client.recover}?email=${em}`);
                } else {
                    setErrEmail(true);
                }
            },
        },
    );

    const { isPending } = mutation;

    const handle = () => {
        if (email.trim().length > 0) {
            mutation.mutate({
                email,
                action: 'reset_password',
            });
        } else {
            setErrEmail(true);
        }
    };

    const handleReCaptcha = (value: any) => {
        console.log(value);
        setVerify(true);
    };

    return (
        <>
            <div className="relative overflow-hidden px-[2px]">
                <div className="mb-4 flex items-center">
                    <h1 className="text-[22px] font-medium">Forgot Password</h1>
                    {isPending && (
                        <i
                            className={cn(
                                'flex items-center p-2',
                                'before:inset-0 before:animate-spin-fast before:rounded-full before:border-4 before:border-y-transparent before:border-l-[#007bffab] before:border-r-[#456fe7] before:border-t-transparent before:content-[""]',
                            )}
                        ></i>
                    )}
                </div>
                <div className="my-2 flex items-center justify-center text-xs text-[#4285f4]">
                    <div className="h-[0.5px] w-[100%] bg-[#c5c5c5]"></div>
                </div>

                {errEmail && (
                    <div className="border border-red-500 px-3 py-3">
                        <p className="mb-2 font-medium">No search results</p>
                        <p>Your search did not return any results. Please try again with other information.</p>
                    </div>
                )}
                <p className="mb-3 mt-4 text-[18px] leading-[1]">
                    Please enter your email address to search for your account.
                </p>
                <Input
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                    }}
                    className={{
                        label: 'mt-[9px] text-base',
                        input: cn('text-sm', 'hover:outline-blue-300', 'focus:outline-blue-300'),
                    }}
                    placeholder="Email address"
                />

                <div className="mt-2 flex justify-end">
                    <ReCAPTCHA className={''} sitekey={import.meta.env.VITE_GG_RECAP} onChange={handleReCaptcha} />
                </div>
                <div className="my-5 flex items-center justify-center text-xs text-[#4285f4]">
                    <div className="h-[0.5px] w-[100%] bg-[#c5c5c5]"></div>
                </div>
                <div className="flex justify-end">
                    <Button onClick={() => {}} className="mr-2 bg-[#abababfe] p-[6px_20px] text-base font-medium">
                        Hủy
                    </Button>
                    <Button
                        disabled={!verify || isPending}
                        onClick={handle}
                        className="p-[6px_20px] text-base font-medium"
                        primary
                    >
                        Find
                    </Button>
                </div>
            </div>
        </>
    );
}

export default FindAccount;
