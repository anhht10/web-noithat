import { memo } from 'react';

function FacebookIcon({ className = '' }) {
    return (
        <svg
            className={className}
            width="24"
            height="25"
            viewBox="0 0 24 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <ellipse cx="12.056" cy="11.3635" rx="10.2904" ry="10.2904" fill="url(#paint0_linear_5_102)" />
            <path
                d="M15.8883 15.4514L16.3454 12.547H13.4858V10.663C13.4858 9.86822 13.8846 9.09303 15.1653 9.09303H16.4662V6.62034C16.4662 6.62034 15.2861 6.42409 14.1584 6.42409C11.8023 6.42409 10.2638 7.81546 10.2638 10.3333V12.547H7.64587V15.4514H10.2638V22.4731C10.7894 22.5535 11.3271 22.5947 11.8748 22.5947C12.4226 22.5947 12.9603 22.5535 13.4858 22.4731V15.4514H15.8883Z"
                fill="#F7F7F7"
            />
            <defs>
                <linearGradient
                    id="paint0_linear_5_102"
                    x1="12.056"
                    y1="1.07308"
                    x2="12.056"
                    y2="21.5928"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stopColor="#18ACFE" />
                    <stop offset="1" stopColor="#0163E0" />
                </linearGradient>
            </defs>
        </svg>
    );
}

export default memo(FacebookIcon);
