export interface TableData {
    field: string;
    header: string;
    showHide?: boolean;
    sortable?: boolean;
    searchable?: boolean;
    hidden?: boolean;
    tooltip?: boolean;
    currency?:boolean;
    type?: 'text' | 'button' | 'anchor' | 'html' | 'custom' | 'number' | 'date' | 'tatTime' | '' | 'blank';
    style?: any;
    action?: (rowData: any) => void;
    customHTML?: any;
    render?: (row: any) => string;
    htmlValue?: any;
    custom_class?: any;
    footer?: boolean;
    input?:boolean;
    popUp?:boolean;
    accordionArrow?: boolean;
    pattern: string;
    tatDecision?: string;
}

