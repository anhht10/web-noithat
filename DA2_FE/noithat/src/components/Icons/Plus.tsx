function Plus({ className = '' }) {
    return (
        <svg
            className={className}
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M15.6 8.00002C15.6 8.33139 15.3314 8.60002 15 8.60002H1C0.668631 8.60002 0.400002 8.33139 0.400002 8.00002C0.400002 7.66865 0.668631 7.40002 1 7.40002H15C15.3314 7.40002 15.6 7.66865 15.6 8.00002Z"
            />
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M8 15.6C7.66863 15.6 7.4 15.3314 7.4 15V1.00002C7.4 0.668653 7.66863 0.400024 8 0.400024C8.33137 0.400024 8.6 0.668653 8.6 1.00002V15C8.6 15.3314 8.33137 15.6 8 15.6Z"
            />
        </svg>
    );
}

export default Plus;
