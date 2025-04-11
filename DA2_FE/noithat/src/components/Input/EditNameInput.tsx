import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css';
import { cn } from '~/utils/cn';

interface Props {
    htmlFor?: string;
    type?: string;
    placeholder?: string;
    placeholderLabel?: string;
    tabIndex?: number;
    error?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onChangeLabel?: (e: React.ChangeEvent<HTMLInputElement>) => void;

    value?: string | number | undefined;
    valueLabel?: string;
    className?: {
        label?: string;
        input?: string;
    };
}

function EditNameInput({
    htmlFor,
    type = 'text',
    placeholder,
    placeholderLabel,
    tabIndex,
    error,
    onChange = () => {},
    onChangeLabel = () => {},

    valueLabel = '',
    value,
    className,
}: Props) {
    return (
        <label htmlFor={htmlFor}>
            {/* <input className={cn('text-lg text-black', className?.label, { 'text-[#8f1100]': error })}>{label}</input> */}
            <input
                tabIndex={-1}
                placeholder={placeholderLabel}
                value={valueLabel}
                onChange={onChangeLabel}
                className={cn(
                    'mb-1 w-full border-b text-lg text-black outline-none outline-offset-0',
                    className?.label,
                    {
                        'border-b-[#8f1100] text-[#8f1100]': error,
                    },
                )}
            />
            <Tippy theme="error" placement="bottom" trigger={error ? 'mouseenter' : ''} content={error}>
                <input
                    id={htmlFor}
                    type={type}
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
    );
}

export default EditNameInput;
