import { useEffect } from 'react';
import { images } from '~/assets/images';
import Image from '~/components/Image';
import echo from '~/echo';

function Chat() {
    return (
        <div className="flex h-full w-full">
            <Image className="m-auto size-[60%]" src={images.bgchat} />
        </div>
    );
}

export default Chat;
