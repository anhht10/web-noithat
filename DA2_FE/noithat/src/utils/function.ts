import {
    differenceInDays,
    differenceInHours,
    differenceInMinutes,
    differenceInMonths,
    isValid,
    parseISO,
} from 'date-fns';

export const isJsonString = (data: string) => {
    try {
        JSON.parse(data);
    } catch (error) {
        return false;
    }

    return true;
};

export const formatCurrency = (amount: number | undefined) => {
    if (!!amount) {
        const format = new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        });
        return format.format(amount).replace(/\s/g, '');
    }
    return '0';
};

type Unit = 'k' | 'tr' | 'tỷ';

export const formatCurrencyShort = (num: number, decimalPlaces: number = 1, unit: Unit = 'tr'): string => {
    if (num >= 1_000_000_000) {
        const result = (num / 1_000_000_000).toFixed(decimalPlaces);
        return isInteger(parseFloat(result)) ? parseFloat(result).toString() + 'tỷ' : result + 'tỷ';
    }

    if (num >= 1_000_000) {
        const result = (num / 1_000_000).toFixed(decimalPlaces);
        return isInteger(parseFloat(result)) ? parseFloat(result).toString() + 'tr' : result + 'tr';
    }

    if (num >= 1_000) {
        const result = (num / 1_000).toFixed(decimalPlaces);
        return isInteger(parseFloat(result)) ? parseFloat(result).toString() + 'k' : result + 'k';
    }

    return num.toString();
};

function isInteger(value: number): boolean {
    return value % 1 === 0;
}

export const formatNumber = (num: number | undefined, stype: 'decimal' | 'percent' = 'decimal') => {
    if (!!num) {
        const format = new Intl.NumberFormat('vi-VN', {
            style: stype,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        });

        return format.format(num);
    }
    return '0';
};

export const parseNumber = (num: string) => {
    // let cleanInput = num.replace(/[^\d,\.]/g, '');

    // if (cleanInput.includes(',')) {
    //     if (cleanInput.lastIndexOf(',') > cleanInput.indexOf('.')) {
    //         cleanInput = cleanInput.replace(/\./g, '');
    //         cleanInput = cleanInput.replace(',', '.');
    //     } else {
    //         cleanInput = cleanInput.replace(',', '.');
    //     }
    // }
    let cleanInput = num
        .replace(/[^\d,]/g, '')
        .replace(',', '.')
        .trim();

    return cleanInput;
};

export const formatDate = (date: any, format = 'dd thg MM, yy') => {
    const d = new Date(date);

    const day = d.getDate();
    const month = d.getMonth() + 1;
    const year = d.getFullYear();

    const formated = format
        .replace('dd', day + '')
        .replace('MM', month + '')
        .replace('yy', year + '');

    return formated;
};

export const buildImageUrl = (id: string, size = '') => {
    if (id) {
        try {
            new URL(id);
            return id;
        } catch (e) {
            const baseUrl = `${import.meta.env.VITE_URL_CLOUNDNAME}/${size}/${id}`;
            return baseUrl;
        }
    }
    return '';
};

export const timeAgo = (timestamp: any) => {
    if (!!timestamp) {
        const date = parseISO(timestamp);

        if (!isValid(date)) {
            return 'now';
        }
        const now = new Date();
        const minutesDiff = differenceInMinutes(now, date);
        const hoursDiff = differenceInHours(now, date);
        const daysDiff = differenceInDays(now, date);
        const monthsDiff = differenceInMonths(now, date);

        if (minutesDiff < 60) {
            return `${minutesDiff} phút`;
        } else if (hoursDiff < 24) {
            return `${hoursDiff} giờ`;
        } else if (daysDiff < 30) {
            return `${daysDiff} ngày`;
        } else if (monthsDiff < 12) {
            return `${monthsDiff} tháng`;
        } else {
            return `${Math.floor(monthsDiff / 12)} năm`;
        }
    }
    return 'now';
};

// function getWeekNumber(date: Date) {
//     const startDate = new Date(date.getFullYear(), 0, 1);
//     const diff = date - startDate;
//     const oneDay = 1000 * 60 * 60 * 24;
//     const dayOfYear = Math.floor(diff / oneDay);
//     return Math.ceil((dayOfYear + 1) / 7);
//   }
