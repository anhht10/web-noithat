import { memo } from 'react';

function PrevIcon({ className = '' }) {
    return (
        <svg
            className={className}
            width="23"
            height="24"
            viewBox="0 0 23 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M0.213419 11.5502C-0.0697355 11.7021 -0.0715006 12.1075 0.210321 12.2619L21.5501 23.9497C21.8192 24.097 22.148 23.9032 22.1493 23.5964L22.2503 0.407082C22.2516 0.100325 21.9245 -0.0963623 21.6542 0.0486479L0.213419 11.5502Z" />
        </svg>
    );
}

export default memo(PrevIcon);
