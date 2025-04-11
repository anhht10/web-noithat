import { memo } from 'react';

const ArrowBottom = ({ className = '' }) => (
    <svg
        className={className}
        width="25"
        height="13"
        viewBox="0 0 25 13"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0.659302 1.69234L2.19038 0.0478516L12.6593 9.79478L23.1282 0.0478516L24.6593 1.69234L12.6593 12.8648L0.659302 1.69234Z"
        />
    </svg>
);

export default memo(ArrowBottom);
