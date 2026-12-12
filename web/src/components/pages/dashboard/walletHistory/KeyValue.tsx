import React, { ReactNode } from "react";
interface Props {
  label: string;
  value: ReactNode;
}
const KeyValue = ({ label, value }: Props) => {
  return (
    <div className="w-full flex justify-between">
      <span className="text-sm text-content4">{label}</span>

      <div className="text-sm text-default-foreground !font-medium">
        {value}
      </div>
    </div>
  );
};

export default KeyValue;
