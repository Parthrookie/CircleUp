import { Toaster } from "sonner";
import { CheckCircle2, XCircle, Info, AlertTriangle } from "lucide-react";

import "./toast.css";

function AppToaster() {
  return (
    <Toaster
      position="top-right"
      duration={3000}
      closeButton
      theme="light"
      icons={{
        success: <CheckCircle2 size={19} />,
        error: <XCircle size={19} />,
        info: <Info size={19} />,
        warning: <AlertTriangle size={19} />,
      }}
      toastOptions={{
        classNames: {
          toast: "circleup-toast",
          title: "circleup-toast-title",
          description: "circleup-toast-description",
          closeButton: "circleup-toast-close",
        },
      }}
    />
  );
}

export default AppToaster;