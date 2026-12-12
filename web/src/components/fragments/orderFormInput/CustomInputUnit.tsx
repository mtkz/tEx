import classNames from "classnames";
import React from "react";

interface Props {
  children?: React.ReactNode;
  readOnly?: boolean;
}

const CustomInputUnit = ({ children, readOnly }: Props) => {
  return (
    <span
      className={classNames("text-sm !font-medium text-nowrap", {
        "text-content4": readOnly,
        "text-foreground": !readOnly,
      })}
    >
      {children}
    </span>
  );
};

export default CustomInputUnit;
