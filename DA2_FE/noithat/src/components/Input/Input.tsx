import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css';
import { cn } from '~/utils/cn';
import Eye from '../Icons/Eye';
import EyeSlash from '../Icons/EyeSlash';
import { useState } from 'react';

interface Props {
    htmlFor?: string;
    label?: string;
    type?: string;
    placeholder?: string;
    tabIndex?: number;
    error?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    value?: string | number | undefined;
    className?: {
        label?: string;
        input?: string;
    };
}

function Input({
    htmlFor,
    label,
    type = 'text',
    placeholder,
    tabIndex = -1,
    error,
    onChange = () => {},
    value,
    className,
}: Props) {
    const [show, setShow] = useState(false);

    return (
        <div className="relative">
            <label htmlFor={htmlFor}>
                <p className={cn('text-lg text-black', className?.label, { 'text-[#8f1100]': error })}>{label}</p>
                <Tippy theme="error" placement="bottom" trigger={error ? 'mouseenter' : ''} content={error}>
                    <input
                        id={htmlFor}
                        type={type === 'password' && show ? 'text' : type}
                        className={cn(
                            'w-full rounded-[6px] bg-white p-[14px_13px_14px_20px] text-base outline-none outline-offset-0',
                            'hover:outline hover:outline-1 hover:outline-[#4285F4]',
                            'focus:outline focus:outline-2 focus:-outline-offset-1 focus:outline-[#4285F4]',
                            className?.input,
                            {
                                'outline-1 outline-[#f45742] hover:outline-[#f45742] focus:-outline-offset-1 focus:outline-[#f45742]':
                                    error,
                            },
                        )}
                        tabIndex={tabIndex}
                        placeholder={placeholder}
                        value={!!value ? value : ''}
                        onChange={onChange}
                    />
                </Tippy>
            </label>
            {type === 'password' && (
                <div className="absolute bottom-[9px] right-[10px]">
                    <button
                        tabIndex={-1}
                        className="flex size-[30px] items-center justify-center bg-transparent"
                        onClick={() => setShow((pre) => !pre)}
                    >
                        {!show && <Eye className="size-[18px]" />}
                        {show && <EyeSlash className="relative size-[18px]" />}
                    </button>
                </div>
            )}
        </div>
    );
}

export default Input;
