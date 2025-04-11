interface Props {
    children: React.ReactNode;
    className?: string;
}

function Menu({ children, className }: Props) {
    return (
        <nav className={className}>
            <div className="">{children}</div>
        </nav>
    );
}
export default Menu;
