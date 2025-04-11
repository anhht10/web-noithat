import { memo } from 'react';

const ArrowEnd = ({ className = '' }) => (
    <svg
        className={className}
        width="26"
        height="25"
        viewBox="0 0 26 25"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M25.3499 24.4H23.3499V0.400024H25.3499V24.4ZM0.649902 2.52002L10.5299 12.4L0.649902 22.28L2.0699 23.7L13.3499 12.4L2.0699 1.10002L0.649902 2.52002Z" />
    </svg>
);

export default memo(ArrowEnd);
