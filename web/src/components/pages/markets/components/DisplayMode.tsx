"use client";

import classNames from "classnames";
import React from "react";

export enum DisplayModes {
  list = "list",
  grid = "grid",
}
interface Props {
  onChange: (val: DisplayModes) => void;
  value: DisplayModes;
}

const DisplayMode = ({ onChange, value = DisplayModes.grid }: Props) => {
  const rows = Array(3).fill(null);
  const boxes = Array(4).fill(null);
  return (
    <div className="flex rounded-small border border-divider p-1 w-fit">
      <div
        role="button"
        className={classNames(
          "w-9 h-6 flex items-center justify-center rounded-small",
          {
            "dark:bg-default bg-content3": value === DisplayModes.list,
            "bg-transparent": value !== DisplayModes.list,
          }
        )}
      >
        <div
          className="w-5 h-5 px-0.5 py-1  flex flex-col justify-between"
          onClick={() => {
            onChange(DisplayModes.list);
          }}
        >
          {rows.map((_, index) => (
            <div
              key={index}
              className={classNames("h-0.5 rounded-full w-full", {
                "bg-foreground": value === DisplayModes.list,
                "bg-content4 opacity-80": value !== DisplayModes.list,
              })}
            />
          ))}
        </div>
      </div>

      <div
        role="button"
        className={classNames(
          "w-9 h-6 flex items-center justify-center rounded-small",
          {
            "dark:bg-default bg-content3": value === DisplayModes.grid,
            "bg-transparent": value !== DisplayModes.grid,
          }
        )}
      >
        <div
          className="w-5 h-5 p-[1px] grid grid-cols-2 gap-[1.5px]"
          onClick={() => {
            onChange(DisplayModes.grid);
          }}
        >
          {boxes.map((_, index) => (
            <div
              key={index}
              className={classNames("rounded-sm", {
                "bg-foreground": value === DisplayModes.grid,
                "bg-content4 opacity-80": value !== DisplayModes.grid,
              })}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default DisplayMode;
