import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import type React from "react";
import { useToast } from "../../contexts/ToastContext";
import type { ToastType } from "../../types";

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="h-5 w-5 text-green-500" />,
  error: <AlertCircle className="h-5 w-5 text-red-500" />,
  info: <Info className="h-5 w-5 text-indigo-500" />,
  warning: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
};

const borders: Record<ToastType, string> = {
  success: "border-l-4 border-green-500",
  error: "border-l-4 border-red-500",
  info: "border-l-4 border-indigo-500",
  warning: "border-l-4 border-yellow-500",
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 w-80">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          data-ocid="toast.toast"
          className={`flex items-start gap-3 rounded-xl bg-white px-4 py-3 shadow-lg ring-1 ring-gray-100 animate-in slide-in-from-right-5 ${borders[toast.type]}`}
        >
          {icons[toast.type]}
          <p className="flex-1 text-sm text-gray-800">{toast.message}</p>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
