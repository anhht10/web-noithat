import { StarIcon } from '~/components/Icons';
import Image from '~/components/Image';

interface Props {
    data: {
        name: string;
        image: string;
        color: string;
    };
}

function ProductCardRate({ data }: Props) {
    return (
        <div className="rounded-[6px] border p-4 shadow-md">
            <div className="flex">
                <div className="size-[50px] shrink-0">
                    <Image className="rounded-[6px]" src={data.image}></Image>
                </div>
                <div className="overflow-hidden pl-2">
                    <h3 className="mt-[3px] truncate font-[360]">{data.name}</h3>
                    <p className="mt-3 font-light">{data.color}</p>
                </div>
            </div>
            <div className="mb-1 mt-5 flex items-center justify-center">
                <StarIcon className="mr-[5px] h-[28px] w-[26px] text-[#e5e7eb]" />
                <StarIcon className="mr-[5px] h-[28px] w-[26px] text-[#e5e7eb]" />
                <StarIcon className="mr-[5px] h-[28px] w-[26px] text-[#e5e7eb]" />
                <StarIcon className="mr-[5px] h-[28px] w-[26px] text-[#e5e7eb]" />
                <StarIcon className="mr-[5px] h-[28px] w-[26px] text-[#e5e7eb]" />
            </div>
        </div>
    );
}

export default ProductCardRate;
