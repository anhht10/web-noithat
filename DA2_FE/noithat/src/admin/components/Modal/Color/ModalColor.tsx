import { useEffect, useState } from 'react';
import styles from './Color.module.scss';
import { cnBind } from '~/utils/cn';
import Input from '~/components/Input/Input';
import Button from '~/components/Button/Button';
import useMutationHook from '~/hooks/useMutationHook';
import { useQueryClient } from '@tanstack/react-query';
import Message from '~/components/Message/Message';
import ColorService from '~/admin/services/ColorService';

const cn = cnBind(styles);

function ModalColor() {
    const [hex, setHex] = useState('#37da86');
    const [errName, setErrName] = useState('');
    const [name, setName] = useState('');

    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<{ text?: string; type?: 'Success' | 'Error' | 'Warring' }>({});

    const queryClient = useQueryClient();
    const mutation = useMutationHook(async (m_data: any) => ColorService.createColor(m_data), {
        onSuccess: async (data: any) => {
            if (data.success) {
                await queryClient.invalidateQueries({ queryKey: ['admin-get-list-color'] });
                setMessage({ type: 'Success', text: 'Create successfully' });
            } else {
                setMessage({ type: 'Error', text: 'Create faild' });
            }
            handleShowMessage();
        },
    });

    const handleShowMessage = (time = 1000) => {
        setShow(true);

        setTimeout(() => {
            setShow(false);
            setMessage({ text: '' });
        }, time);
    };

    const handleCreate = async () => {
        const n = !!name ? name : hex;
        mutation.mutate({ name: n, hex });
    };

    return (
        <div className="relative w-[300px] overflow-hidden">
            <Message isShow={show} location="right" data={message} />

            <div className="container flex flex-col items-center">
                <label className="">
                    <input
                        className={cn('input')}
                        type="color"
                        value={hex}
                        onChange={(e) => {
                            setHex(e.target.value);
                        }}
                    />
                </label>
            </div>

            <div className="mx-3 mt-4 px-2">
                <Input
                    tabIndex={1}
                    error={errName}
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        setErrName('');
                    }}
                    className={{
                        label: 'font-[350]',
                        input: 'mt-[0] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                    }}
                    label="Name"
                    placeholder={hex}
                />
            </div>
            <div className="mx-3 mt-[25px] flex justify-end px-2">
                <Button onClick={handleCreate} primary className="ml-2 mt-auto bg-[#6d9bff] p-2 hover:bg-[#5087ff]">
                    Tạo
                </Button>
            </div>
        </div>
    );
}

export default ModalColor;
