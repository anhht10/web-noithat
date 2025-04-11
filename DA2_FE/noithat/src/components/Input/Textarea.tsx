import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css';
import { cn } from '~/utils/cn';

interface Props {
    htmlFor?: string;
    label?: string;
    placeholder?: string;
    tabIndex?: number;
    error?: string;
    onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    value?: string;
    className?: {
        label?: string;
        input?: string;
    };
    cols?: number;
    rows?: number;
    maxLength?: number;
}

function Textarea({ htmlFor, label, placeholder, tabIndex, error, onChange, value, className, ...props }: Props) {
    return (
        <label htmlFor={htmlFor}>
            <p className={cn('text-lg text-black', className?.label, { 'text-[#8f1100]': error })}>{label}</p>
            <Tippy theme="error" placement="bottom" trigger={error ? 'mouseenter' : ''} content={error}>
                <textarea
                    {...props}
                    // onChange={() => {}}
                    onChange={onChange}
                    value={value}
                    placeholder={placeholder}
                    id={htmlFor}
                    tabIndex={tabIndex}
                    name=""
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
                ></textarea>
            </Tippy>
        </label>
    );
}

export default Textarea;
