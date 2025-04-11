import classNames, { ArgumentArray } from 'classnames';
import classNamesBind from 'classnames/bind';
import { twMerge } from 'tailwind-merge';

export function cn(...args: ArgumentArray) {
    return twMerge(classNames(args));
}

export function cnBind(styles: { [key: string]: string }) {
    const cx = classNamesBind.bind(styles);
    return (...args: any[]): string => {
        return twMerge(cx(...args));
    };
}
