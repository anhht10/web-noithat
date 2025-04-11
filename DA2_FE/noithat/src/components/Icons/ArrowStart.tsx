import { memo } from 'react';

const ArrowStart = ({ className = '' }) => (
    <svg
        className={className}
        width="25"
        height="25"
        viewBox="0 0 25 25"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M2 0.400024H0V24.4H2V0.400024ZM22.7 23.7L11.42 12.4L22.72 1.10002L24.14 2.52002L14.24 12.4L24.12 22.28L22.7 23.7Z" />
    </svg>
);

export default memo(ArrowStart);
