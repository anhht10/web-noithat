import { memo } from 'react';

const ArrowLeft = ({ className = '' }) => (
    <svg
        className={className}
        width="14"
        height="24"
        viewBox="0 0 14 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M12.1125 24L0.300049 12L12.3 0L13.6125 1.3125L2.92505 12L13.425 22.5L12.1125 24Z" />
    </svg>
);

export default memo(ArrowLeft);
