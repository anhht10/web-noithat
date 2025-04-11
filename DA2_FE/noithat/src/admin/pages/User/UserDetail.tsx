import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Modal from '~/admin/components/Modal/Modal';
import ModalUser from '~/admin/components/Modal/User/ModalUser';
import Table from '~/admin/components/Table';
import UserService from '~/admin/services/UserService';
import Button from '~/components/Button/Button';
import { BoxIcon } from '~/components/Icons';
import Image from '~/components/Image';
import { tableOrderUser } from '~/Test/TestData';
import { buildImageUrl } from '~/utils/function';

const fetchUserDetail = async ({ queryKey }: any) => {
    const params = queryKey[1];

    return await UserService.getUser(params.id);
};

function UserDetail() {
    const { id } = useParams();
    const [openModal, setOpenModal] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-get-user-detal', { id }],
        queryFn: fetchUserDetail,
        refetchOnWindowFocus: false,
        enabled: !!id,
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });

    return (
        <div className="mx-[25px] flex h-[99.8%] flex-col">
            <h1 className="mt-[25px]">
                <span className="text-[#3C3C3C]">Home</span>
                <span className="text-[#3C3C3C]"> / </span>
                <span className="text-[#3C3C3C]"> User </span>
                <span className="font-medium text-[#000]"> / </span>
                <span className="font-medium text-[#2876FC]">{data?.data?.name}</span>
            </h1>
            <div className="mt-[20px] flex flex-1 overflow-hidden rounded-[6px] px-6">
                <div className="flex w-[260px] flex-col items-center rounded-[6px] bg-white text-[18px] text-black *:my-[6px]">
                    <label htmlFor="user_avatar">
                        {!!true ? (
                            <Image
                                className="!mt-[30px] size-[200px] rounded-full"
                                src={buildImageUrl(data?.data?.avatar)}
                            />
                        ) : (
                            <div className="mt-[30px] flex size-[200px] rounded-full border border-dashed border-[#2876FC]">
                                <p className="m-auto">Avatar</p>
                            </div>
                        )}
                    </label>
                    <h3 className="!text-[20px] font-medium">{data?.data?.name}</h3>
                    <p className="font-normal text-[#2876FC]">+84 090102201</p>
                    <p className="font-medium text-[#2876FC]">{data?.data?.email}</p>
                    <div className="!my-3 w-full px-[30px]">
                        <h4 className="mb-[6px] text-[18px] font-medium">Last order</h4>
                        <p className="text-[16px]">1 day ago - #1</p>
                        <h4 className="mb-[6px] mt-4 text-[18px] font-medium">Average order</h4>
                        <p className="text-[16px]">$4</p>
                    </div>
                    <div className="flex flex-1">
                        <Button
                            onClick={() => setOpenModal(true)}
                            primary
                            className="mb-4 mt-auto h-10 w-28 rounded-[0] text-[16px]"
                        >
                            Update
                        </Button>
                    </div>
                </div>
                <div className="ml-5 flex flex-1 flex-col">
                    <div className="grid grid-cols-3 gap-x-4">
                        {/* Card Component */}
                        <div className="flex h-[150px] w-full items-center justify-between rounded-[6px] bg-white px-5">
                            <div className="*:my-[8px]">
                                <h3 className="font-normal text-[#4F4F4F]">Number Items</h3>
                                <p className="font-semibold">100</p>
                            </div>
                            <BoxIcon className="h-[80px] w-[70px]" />
                        </div>
                        <div className="flex h-[150px] w-full items-center justify-between rounded-[6px] bg-white px-5">
                            <div className="*:my-[8px]">
                                <h3 className="font-normal text-[#4F4F4F]">Number Items</h3>
                                <p className="font-semibold">100</p>
                            </div>
                            <BoxIcon className="h-[80px] w-[70px]" />
                        </div>
                        <div className="flex h-[150px] w-full items-center justify-between rounded-[6px] bg-white px-5">
                            <div className="*:my-[8px]">
                                <h3 className="font-normal text-[#4F4F4F]">Number Items</h3>
                                <p className="font-semibold">100</p>
                            </div>
                            <BoxIcon className="h-[80px] w-[70px]" />
                        </div>
                    </div>
                    <div className="mt-[28px] grid flex-1 grid-cols-2 gap-x-5">
                        <div className="relative w-full bg-white">
                            <h3 className="ml-4 mt-3 text-[20px] font-medium">Orders</h3>
                            <div className="absolute bottom-5 left-4 right-4 top-10 !overflow-x-auto scroll-2">
                                <Table
                                    col={tableOrderUser.col}
                                    rows={tableOrderUser.rows}
                                    className="table-order_of_user"
                                />
                            </div>
                        </div>
                        <div className="relative w-full bg-white">
                            <h3 className="ml-4 mt-3 text-[20px] font-medium">Orders</h3>
                            <div className="absolute bottom-5 left-4 right-4 top-10 !overflow-x-auto scroll-2">
                                <Table
                                    col={tableOrderUser.col}
                                    rows={tableOrderUser.rows}
                                    className="table-order_of_user"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Modal keyid="update-user" title={'Add User'} isVisible={openModal} onClose={() => setOpenModal(false)}>
                <ModalUser data={data?.data} type="update" />
            </Modal>
        </div>
    );
}

export default UserDetail;
