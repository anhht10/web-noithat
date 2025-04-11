import styles from './Table.module.scss';
import { cnBind } from '~/utils/cn';
import { DataTable } from './type';
import { memo } from 'react';

const cn = cnBind(styles);

interface Props extends DataTable {
    className?: string | string[];
}

function Table({ className, col, rows }: Props) {
    return (
        <div className="w-full">
            <table className={cn(className)}>
                <thead>
                    <tr>
                        {col.map((item, index) => (
                            <th key={index}>{item}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows &&
                        rows!.map((row, index) => (
                            <tr
                                className={cn('hover:bg-blue-50', row.className)}
                                key={index}
                                onClick={(e) => {
                                    if (row?.action) {
                                        row.action(e);
                                    }
                                }}
                            >
                                {row?.data?.map((item: any, key: number) => <td key={key}>{item}</td>)}
                            </tr>
                        ))}
                </tbody>
            </table>
        </div>
    );
}

export default memo(Table);
