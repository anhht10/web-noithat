import { cn } from '~/utils/cn';

interface Props {
    data?: { name: string; value: any }[];
}
function DetailSpect({ data }: Props) {
    const productDetails = [
        { name: 'Chiều dài', value: '259 cm' },
        { name: 'Chiều rộng', value: '175 cm' },
        { name: 'Chiều cao', value: '80 cm' },
        { name: 'Chiều sâu', value: '60/80' },
        { name: 'Chiều cao chân', value: '5 cm' },
        { name: 'Cân nặng', value: '95 kg' },
        { name: 'Tổng thể', value: '259x175x60/80' },
        { name: 'Chất liệu', value: 'Vải mát' },
        { name: 'Kiểu dáng', value: 'Kiểu đứng ngang' },
        { name: 'Tổng hợp', value: '3 ghế, 3 gối' },
        { name: 'Thành phần khác', value: '20% coton' },
        { name: 'Mã sản phẩm', value: '22u3fscdahf' },
    ];

    return (
        <div
            className={cn(
                'mt-4 grid max-w-[780px] grid-cols-1 rounded-lg border border-gray-200 p-4 shadow-sm *:pl-[5px]',
                'md:grid-cols-2',
            )}
        >
            {data?.map((detail, index) => (
                <div
                    key={index}
                    className={cn(
                        'flex justify-between border-b border-gray-300 py-2 *:hover:text-primary',
                        'md:odd:pr-[36.5px] md:even:pl-[36.5px]',
                    )}
                >
                    <div className="font-medium text-gray-700">{detail.name}</div>
                    <div className="text-right text-gray-500">{detail.value}</div>
                </div>
            ))}
        </div>
    );
}

export default DetailSpect;

// import React from 'react';

// const DetailSpect = () => {
//     const productDetails = [
//         { name: 'Chiều dài', value: '259 cm' },
//         { name: 'Chiều rộng', value: '175 cm' },
//         { name: 'Chiều cao', value: '80 cm' },
//         { name: 'Chiều sâu', value: '60/80' },
//         { name: 'Chiều cao chân', value: '5 cm' },
//         { name: 'Cân nặng', value: '95 kg' },
//         { name: 'Tổng thể', value: '259x175x60/80' },
//         { name: 'Chất liệu', value: 'Vải mát' },
//         { name: 'Kiểu dáng', value: 'Kiểu đứng ngang' },
//         { name: 'Tổng hợp', value: '3 ghế, 3 gối' },
//         { name: 'Thành phần khác', value: '20% coton' },
//         { name: 'Mã sản phẩm', value: '22u3fscdahf' },
//     ];

//     return (
//         <div className="mt-8 grid grid-cols-2 gap-x-[73px] p-4">
//             {productDetails.map((detail, index) => (
//                 <div key={index} className="flex justify-between py-2">
//                     <div className="font-medium text-gray-800">{detail.name}</div>
//                     <div className="text-gray-600">{detail.value}</div>
//                 </div>
//             ))}
//         </div>
//     );
// };

// export default DetailSpect;
