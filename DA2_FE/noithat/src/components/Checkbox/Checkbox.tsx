import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { cn } from '~/utils/cn';

interface Props {
    className?: { label?: string; box?: string };
    label?: React.ReactNode;
    name?: string;
    value?: string | number;
    onClick?: () => void;
    isCheck?: boolean;
    type?: string;
}

function Checkbox({ className, label, name, value, onClick, isCheck = false, type = 'checkbox' }: Props) {
    return (
        <label data-checkbox={true} className={cn('flex items-center', className?.label)}>
            <input
                onChange={() => {
                    if (onClick) {
                        onClick();
                    }
                    isCheck = !isCheck;
                }}
                name={name}
                value={value}
                checked={isCheck}
                data-checkbox={true}
                type={type}
                className={cn(
                    'size-[11px]',
                    'flex cursor-pointer appearance-none items-center justify-center border border-black checked:bg-black',
                    'before:hidden before:h-[70%] before:w-[70%] before:bg-tick before:bg-cover before:content-[""] checked:before:block',
                    className?.box,
                )}
            />
            {label && <div className="mx-3 select-none">{label}</div>}
        </label>
    );
}

const Loading = ({ className = { label: '' } }) => (
    <div data-checkbox={true} className={cn('flex items-center', className?.label)}>
        <Skeleton className={cn('size-[13px]')} />
        <Skeleton width={150} className="mx-3 select-none" />
    </div>
);

Checkbox.Loading = Loading;

export default Checkbox;
