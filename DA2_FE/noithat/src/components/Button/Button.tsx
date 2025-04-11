// import { Link } from 'react-router-dom';
// import { cn } from '~/utils/cn';

// interface Props {
//     children: React.ReactNode;
//     to?: string;
//     href?: string;

//     className?: string;
//     primary?: boolean;
//     outline?: boolean;
//     text?: boolean;
//     rounded?: boolean;
//     disabled?: boolean;

//     onClick?: () => void;
//     leftIcon?: React.ReactNode;
//     rightIcon?: React.ReactNode;
// }

// function Button({
//     children,
//     to,
//     href,
//     className,
//     primary,
//     outline,
//     text,
//     rounded,
//     disabled,
//     leftIcon,
//     rightIcon,
//     onClick,
//     ...passProps
// }: Props) {
//     let Comp: React.ElementType = 'button';

//     const props: Record<string, any> = {
//         onClick,
//         ...passProps,
//     };

//     if (disabled) {
//         Object.keys(props).forEach((key) => {
//             if (key.startsWith('on') && typeof props[key] === 'function') {
//                 delete props[key];
//             }
//         });
//     }

//     if (to) {
//         props.to = to;
//         Comp = Link;
//     } else if (href) {
//         props.href = href;
//         Comp = 'a';
//     }

//     return (
//         <Comp
//             className={cn(
//                 'flex cursor-pointer select-none rounded-[10px] border border-solid border-transparent p-[6px_12px] text-white',
//                 {
//                     // 'rounded-full border-[#3f45f9] hover:border-[#8c8fff] hover:bg-[#3f45f93b]': rounded,
//                     'hover:[#456feb] bg-primary hover:bg-[#F1A12D]': primary,
//                     // 'border-current text-[#3f45f9] hover:border-current hover:bg-[#3f45f93e]': outline,
//                 },
//                 className,
//                 { 'pointer-events-none bg-slate-500 opacity-50': disabled },
//             )}
//             {...props}
//         >
//             {leftIcon && <span className="my-auto mr-2 text-center *:size-5">{leftIcon}</span>}
//             {children}
//             {rightIcon && (
//                 <span className="my-auto ml-2 flex-1 justify-end text-center *:ml-auto *:size-5">{rightIcon}</span>
//             )}
//         </Comp>
//     );
// }

// export default Button;

import { memo } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '~/utils/cn';

interface Props {
    children: React.ReactNode;
    to?: string;
    href?: string;

    className?: string;
    primary?: boolean;
    outline?: boolean;
    text?: boolean;
    rounded?: boolean;
    disabled?: boolean;

    onClick?: () => void;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    tabIndex?: number;
}

function Button({
    children,
    to,
    href,
    className,
    primary,
    outline,
    text,
    rounded,
    disabled,
    leftIcon,
    rightIcon,
    onClick,
    tabIndex = -1,
    ...passProps
}: Props) {
    let Comp: React.ElementType = 'button';

    const props: Record<string, any> = {
        onClick,
        ...passProps,
    };

    if (disabled) {
        Object.keys(props).forEach((key) => {
            if (key.startsWith('on') && typeof props[key] === 'function') {
                delete props[key];
            }
        });
    }

    if (to) {
        props.to = to;
        Comp = Link;
    } else if (href) {
        props.href = href;
        Comp = 'a';
    }

    return (
        <Comp
            tabIndex={tabIndex}
            className={cn(
                'cursor-pointer select-none rounded-[6px] border border-solid border-transparent p-[6px_12px] text-white',
                {
                    // 'rounded-full border-[#3f45f9] hover:border-[#8c8fff] hover:bg-[#3f45f93b]': rounded,
                    'hover:[#456feb] bg-primary hover:bg-[#F1A12D]': primary,
                    // 'border-current text-[#3f45f9] hover:border-current hover:bg-[#3f45f93e]': outline,
                },
                className,
                { 'pointer-events-none bg-[#9c9c9c] opacity-50': disabled },
            )}
            {...props}
        >
            {children}
        </Comp>
    );
}

export default memo(Button);
