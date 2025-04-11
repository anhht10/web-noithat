import { memo } from 'react';

function ArrowIcon({ className = '' }) {
    return (
        <svg
            className={className}
            width="25"
            height="14"
            viewBox="0 0 25 14"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M11.1086 0.975434C11.626 0.47287 12.4492 0.47287 12.9666 0.975434L23.6333 11.3365C24.1615 11.8496 24.1738 12.6937 23.6607 13.2219C23.1476 13.7501 22.3035 13.7624 21.7753 13.2493L12.0376 3.79065L2.29994 13.2493C1.77173 13.7624 0.9276 13.7501 0.414522 13.2219C-0.0985555 12.6937 -0.0862879 11.8496 0.441923 11.3365L11.1086 0.975434Z"
            />
        </svg>
    );
}

export default memo(ArrowIcon);
