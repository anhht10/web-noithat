export interface DataTable {
    col: any[];
    rows?: { data: any; action?: (e: any) => void; className?: string }[];
}
