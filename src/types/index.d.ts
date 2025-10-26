declare module "@/components/ui/toaster" {
  export function Toaster(): JSX.Element;
}

declare module "@/components/ui/use-toast" {
  export function useToast(): {
    toast: (props: any) => void;
    toasts: any[];
  };
}

declare module "@/components/ui/switch" {
  export const Switch: React.ForwardRefExoticComponent<any>;
}

declare module "@/components/ui/toast" {
  export const Toast: React.ForwardRefExoticComponent<any>;
  export const ToastProvider: React.FC<any>;
  export const ToastViewport: React.ForwardRefExoticComponent<any>;
  export const ToastTitle: React.ForwardRefExoticComponent<any>;
  export const ToastDescription: React.ForwardRefExoticComponent<any>;
  export const ToastClose: React.ForwardRefExoticComponent<any>;
  export const ToastAction: React.ForwardRefExoticComponent<any>;
}
