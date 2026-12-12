import React, { memo } from "react";

interface Props {
  isHidden: boolean;
  className?: string;
  value: string | number | null;
}

const MaskedValue = ({ isHidden, className, value }: Props) => {
  const masked = !value ? "*" : "*".repeat(value.toString().length);

  return <span className={className}>{isHidden ? masked : value}</span>;
};

export default memo(MaskedValue);
