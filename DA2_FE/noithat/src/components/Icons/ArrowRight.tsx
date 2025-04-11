import { memo } from 'react';

const ArrowLeft = ({ className = '' }) => (
    <svg
        className={className}
        width="15"
        height="25"
        viewBox="0 0 15 25"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M2.11191 24.1L0.789073 22.7771L11.3718 12.1945L0.600098 1.42281L1.92293 0.0999756L14.0174 12.1945L2.11191 24.1Z" />
    </svg>
);

export default memo(ArrowLeft);
