import { memo } from 'react';

const ArrowNextIcon = ({ width = '12px', height = '24px', className = '' }) => (
    <svg
        className={className}
        width={width}
        height={height}
        viewBox="0 0 12 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M1.18792 0.43412C1.77658 -0.0143892 2.61738 0.0992323 3.06589 0.687901L11.0197 11.1273C11.4125 11.6428 11.4125 12.3572 11.0197 12.8727L3.06589 23.3121C2.61738 23.9008 1.77658 24.0144 1.18792 23.5659C0.599248 23.1174 0.485626 22.2766 0.934135 21.6879L8.31539 12L0.934135 2.3121C0.485626 1.72343 0.599248 0.882629 1.18792 0.43412Z"
        />
    </svg>
);

export default memo(ArrowNextIcon);
