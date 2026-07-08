export interface ProfileOption {
    icon: string;
    label: string;
    value?: string;
    action?: () => void;
    class?: string[];
    disabled?: boolean
    specialOption?: boolean
}
