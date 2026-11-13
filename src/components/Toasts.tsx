import {
  Toast,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from '@ui-sdk/react/toast';

const Toasts = () => (
  <ToastRegion side="bottom" align="center" className="toasts">
    {() => (
      <Toast className="toast">
        <span className="led" aria-hidden="true" />
        <ToastTitle className="toast-title" />
        <ToastDescription className="toast-description" />
      </Toast>
    )}
  </ToastRegion>
);

export default Toasts;
