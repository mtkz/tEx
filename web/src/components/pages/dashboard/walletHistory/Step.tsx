import classNames from "classnames";
import React from "react";

interface Props {
  isActive: boolean;
  hasEdge: boolean;
  title: string;
  subTitle?: string;
  edgeIsActive: boolean;
}

const Step = ({ isActive, hasEdge, title, subTitle, edgeIsActive }: Props) => {
  return (
    <div className="flex gap-2">
      <div className="flex flex-col  items-center gap-1">
        <div
          className={classNames("w-2 h-2 rounded-full", {
            "bg-primary": isActive,
            "bg-content4": !isActive,
          })}
        />
        {hasEdge && (
          <div
            className={classNames("w-[2px] h-9 ", {
              "bg-primary": edgeIsActive,
              "bg-content4": !edgeIsActive,
            })}
          />
        )}
      </div>

      <div className="flex flex-col h-[52px] -translate-y-2">
        <span
          className={classNames("text-sm !font-medium", {
            "text-default-foreground ": isActive,
            "text-content4": !isActive,
          })}
        >
          {title}
        </span>
        <span className="text-xs text-content4">{subTitle}</span>
      </div>
    </div>
  );
};

export default Step;
