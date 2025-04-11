import { Link, NavLink } from 'react-router-dom';
import { cn } from '~/utils/cn';

interface Props {
    children: React.ReactNode;
    to: string;
    enable?: boolean;
}
function Item({ children, to, enable = true }: Props) {
    return (
        <NavLink
            onClick={(e) => {
                if (!enable) {
                    e.preventDefault();
                }
            }}
            to={to}
            className={(nav) =>
                cn('block px-6 py-[10px] font-[320] hover:bg-[#d1d1d1]', {
                    'bg-[#f1f1f1]': nav.isActive,
                    // hidden: !enable,
                })
            }
        >
            {children}
        </NavLink>
    );
}

export default Item;
