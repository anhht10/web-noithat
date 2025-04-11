import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CategoryService from '~/admin/services/CategoryService';
import Button from '~/components/Button/Button';
import Input from '~/components/Input/Input';
import Textarea from '~/components/Input/Textarea';
import Message from '~/components/Message/Message';
import useMutationHook from '~/hooks/useMutationHook';

interface Data {
    data?: {
        slug?: string;
        id?: string;
        title?: string;
        description?: string;
    };
}

interface Props extends Data {
    callback?: () => void;
    type?: 'update' | 'create';
}

function ModalCategory({ callback = () => {}, type = 'create', data }: Props) {
    const [title, setTitle] = useState(!!data?.title ? data.title : '');
    const [description, setDescription] = useState(!!data?.description ? data.description : '');

    const [errTitle, setErrTitle] = useState('');

    const [show, setShow] = useState(false);

    const navigate = useNavigate();

    const mutation = useMutationHook(async (m_data: any) => {
        if (type === 'create') {
            return await CategoryService.createCategory(m_data);
        } else {
            return await CategoryService.updateCategory(data?.id, m_data);
        }
    });

    const { data: d, isPending } = mutation;

    const queryClient = useQueryClient();
    useEffect(() => {
        if (d) {
            if (d?.success) {
                const fetch = async () => {
                    if (type === 'create') {
                        await queryClient.invalidateQueries({ queryKey: ['admin-get-list-categoty'] });
                    } else {
                        if (data?.slug !== d?.data?.slug) {
                            navigate(`/admin/categories/${d?.data?.slug}`);
                        }

                        setShow(true);
                        setTimeout(() => {
                            setShow(false);
                        }, 1000);
                    }
                };
                fetch();
                callback();
            }
        }
    }, [isPending]);

    const onAction = () => {
        if (title.trim().length > 0) {
            mutation.mutate({
                title,
                description,
            });
            setErrTitle('');
        } else {
            setErrTitle('Title is empty');
        }
    };

    return (
        <div className="relative overflow-hidden px-6">
            <Message isShow={show} data={{ text: 'Update successfully', type: 'Success' }} />
            <div className="mb-6">
                <Input
                    tabIndex={1}
                    value={title}
                    error={errTitle}
                    onChange={(e) => {
                        setTitle(e.target.value);
                        setErrTitle('');
                    }}
                    className={{
                        label: 'font-[350]',
                        input: 'mt-[4px] w-[528px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                    }}
                    placeholder="Title"
                    label="Title (Required)"
                />
            </div>
            <div>
                <Textarea
                    tabIndex={2}
                    value={!!description ? description : ''}
                    onChange={(e) => {
                        setDescription(e.target.value);
                    }}
                    className={{
                        label: 'font-[350]',
                        input: 'mt-[4px] p-[13px_13px_13px_20px] font-light text-black !outline !outline-1 !-outline-offset-1 outline-[#9bbdf6]',
                    }}
                    label="Desctiprion"
                    placeholder="Description"
                    rows={5}
                    maxLength={1200}
                />
            </div>
            <div className="mt-6 flex h-[45px] justify-end">
                <Button onClick={onAction} primary className="my-auto rounded-full p-[10px_16px]">
                    Done
                </Button>
            </div>
        </div>
    );
}

export default ModalCategory;
