export interface ReportMeta {
    id: string;
    href: string;
    icon: React.ReactNode;
    accentColor: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    category: string;
    title: string;
    description: string;
    filters: string[];
    outputs: string[];
}