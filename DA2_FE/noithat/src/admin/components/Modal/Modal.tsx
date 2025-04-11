import { useEffect } from 'react';

interface Props {
    keyid?: string;
    children: React.ReactNode;
    isVisible?: boolean;
    title?: String;
    onClose?: () => void;
    hideClickOutside?: boolean;
}

function Modal({ keyid, children, isVisible, title, onClose, hideClickOutside = false }: Props) {
    const handleClose = (e: any) => {
        if (e.target.id === `modal-${keyid}` && hideClickOutside) {
            if (onClose) {
                onClose();
            }
        }
    };
    return (
        isVisible && (
            <div
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/25 backdrop-blur-sm"
                onClick={handleClose}
                id={`modal-${keyid}`}
            >
                <div className="rounded-md bg-white">
                    <header className="flex h-8 justify-between rounded-t-md bg-[#434343] text-white">
                        <h1 className={'my-auto ml-2 font-medium'}>{title}</h1>
                        <button
                            className="size-8 place-self-end rounded-tr-md text-xl hover:bg-red-300 hover:text-white"
                            onClick={onClose}
                        >
                            x
                        </button>
                    </header>
                    <div className="p-2">{children}</div>
                </div>
            </div>
        )
    );
}

export default Modal;
