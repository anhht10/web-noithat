import Tippy from '@tippyjs/react/headless';
import { memo, useEffect, useState } from 'react';
import { MsContact } from '~/components/Icons';
import Popper from './Popper';
import echo from '~/echo';
import { useAppSelector } from '~/redux/hooks';

function ButtonFixed() {
    const [visible, setVisible] = useState(false);
    const [newMessage, setNewMessage] = useState({ show: false, msg: '' });
    const user = useAppSelector((root) => root.user);

    useEffect(() => {
        echo.private(`admin.send.msg.to.client.${user?.id}`).listen('Admin\\Msg\\MsgChannelEvent', (e: any) => {
            console.log(visible);

            console.log(!visible);

            setNewMessage({ show: true, msg: e.msg.content });

            setTimeout(() => {
                setNewMessage({ msg: e.msg.content, show: false });
            }, 4000);
        });
        return () => {
            // channel.stopListening('Client\\Msg\\MsgChannelEvent');
            echo.leaveChannel('client.send.msg.to.admin');
        };
    }, [user?.id, visible]);
    return (
        <div className="absolute right-0 flex items-center">
            {!visible && newMessage.show && (
                <div className="relative mr-3 flex min-h-[40px] min-w-[160px] max-w-[200px] items-center rounded-md bg-white px-3 py-2 leading-5 shadow-[0_0_10px_#9c9c9c] before:absolute before:-right-[6px] before:top-1/2 before:size-3 before:-translate-y-1/2 before:rotate-45 before:bg-white before:shadow-[6px_-6px_8px_#9c9c9c]">
                    <p className="line-clamp-2">{newMessage.msg} </p>
                </div>
            )}
            <Tippy
                animation="fade"
                placement="left-end"
                offset={[-10, 6]}
                interactive
                trigger="click"
                render={() => {
                    return (
                        visible && (
                            <Popper cb={() => setNewMessage({ show: false, msg: '' })} newMessage={newMessage.msg} />
                        )
                    );
                }}
                onHide={() => {
                    console.log('hidden');

                    setVisible(false);
                }}
                onShow={() => {
                    console.log('show');

                    setVisible(true);
                }}
            >
                <div className="relative flex size-[50px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-full bg-[#5283ff]">
                    <div className="absolute right-[9px] top-[5px] size-[8px]">
                        <div className="absolute top-0 size-[8px] rounded-full bg-red-400"></div>
                        <div className="absolute top-0 h-full w-full animate-ping rounded-full border bg-red-400"></div>
                    </div>
                    <MsContact className="size-[32px] shrink-0 text-[#fff]" />
                    <span className="text-[8px] font-[380]">Liên hệ</span>
                </div>
            </Tippy>
        </div>
    );
}

export default memo(ButtonFixed);
