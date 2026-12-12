import React from "react";

interface Props {
  label: string;
  value: string | React.ReactNode;
  unit?: string;
}
const OrderConfirmationItem = ({ label, value, unit }: Props) => {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-content4">{label}</span>
      <div className="flex rtl:flex-row-reverse gap-0.5">
        <span className="text-sm text-foreground !font-medium">{value}</span>
        <span className="text-sm text-foreground !font-medium">{unit}</span>
      </div>
    </div>
  );
};

export default OrderConfirmationItem;

 
