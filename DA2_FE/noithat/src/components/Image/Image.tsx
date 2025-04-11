import { memo, useState } from 'react';
import { images } from '~/assets/images';
import { cn } from '~/utils/cn';

interface Props {
    to?: string;
    src: any;
    alt?: string;
    className?: string;
    fallback?: string;
}

function Image({ src, alt, className, fallback: customFallback = images.default_picture }: Props) {
    const [fallback, setFallback] = useState('');

    const handleError = () => {
        setFallback(customFallback);
    };

    return (
        <img
            className={cn('h-full w-full object-cover', className)}
            src={src !== '' && src !== undefined ? src : fallback}
            alt={alt}
            onError={handleError}
        />
    );
}

export default memo(Image);
