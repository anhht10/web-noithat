import { memo } from 'react';

const ArrowPrevIcon = ({ width = '11px', height = '24px', className = '' }) => (
    <svg
        className={className}
        width={width}
        height={height}
        viewBox="0 0 11 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M10.1264 0.274193C9.53772 -0.174317 8.69692 -0.0606951 8.24841 0.527973L0.294582 10.9674C-0.0981836 11.4829 -0.0981932 12.1973 0.294582 12.7128L8.24841 23.1522C8.69692 23.7408 9.53772 23.8545 10.1264 23.4059C10.7151 22.9574 10.8287 22.1166 10.3802 21.528L2.99891 11.8401L10.3802 2.15217C10.8287 1.5635 10.7151 0.722702 10.1264 0.274193Z"
        />
    </svg>
);

export default memo(ArrowPrevIcon);
