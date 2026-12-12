import React, { ReactNode } from "react";
import { useAuthStore } from "../pages/auth/authStore";

interface Props {
  label: string;
  value?: string | ReactNode;
  unit?: string;
}

const KeyValuePair = ({ label, value, unit }: Props) => {
  const { isLoggedIn } = useAuthStore();
  return (
    <div className="flex justify-between items-center w-full">
      <span className="text-xs text-content4">{label}</span>
      <div className="text-sm text-foreground !font-medium flex gap-0.5 rtl:flex-row-reverse">
        <span> {isLoggedIn ? (value ?? 0) : "--"}</span>
        <span>{unit}</span>
      </div>
    </div>
  );
};

export default KeyValuePair;
