"use client";

import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-bold";
import AltArrowUp from "@iconify-icons/solar/alt-arrow-up-bold";
import { Icon } from "@iconify/react";
import classNames from "classnames";
import { memo, useCallback } from "react";
import {
  NumberFormatValues,
  NumericFormat,
  NumericFormatProps,
} from "react-number-format";

interface Props extends Omit<NumericFormatProps, "onChange"> {
  label?: string;
  precision?: number;
  endContent?: React.ReactNode;
  midContent?: React.ReactNode;
  onChange: (value: string | number, name: string) => void;
  name: string;
  value?: string | number;
  // maxValue?: number;
  minValue?: number;
  errorMessage?: string;
  setActiveField?: (field: string | null) => void;
}

const OrderFormInput = ({
  label,
  readOnly,
  precision = 2,
  endContent,
  onChange,
  midContent,
  name,
  value,
  errorMessage,
  setActiveField,
  // maxValue,
  ...props
}: Props) => {
  const formattedValue =
    value === undefined || value === null || value == "0" ? "" : value;

  const handleChange = useCallback(
    (values: NumberFormatValues) => {
      onChange(values.value, name);
    },
    [name, onChange]
  );

  const handleStep = useCallback(
    (direction: "up" | "down") => {
      if (value != null) {
        let current = +value;
        const step = 1 / Math.pow(10, precision);

        if (direction === "up") {
          current += step;
          // if (maxValue != null && current > maxValue) return;
        } else {
          current -= step;
          if (current < 0) current = 0;
        }

        // 👇 ensure activeField is tracked
        setActiveField?.(name);
        onChange(current, name);
      }
    },
    [precision, value, 
      // maxValue,
       name, setActiveField]
  );

  return (
    <div className="w-full relative py-1 ">
      <label
        className={classNames(
          "flex gap-2 border items-center px-[14px] rounded-small ",
          {
            "bg-transparent": !readOnly,
            "bg-content3 pointer-events-none": readOnly,
            "border-danger": !!errorMessage,
            "border-default-400": !errorMessage,
          }
        )}
      >
        <span className="text-sm text-default-500 !font-medium ">{label}</span>

        <NumericFormat
          onFocus={() => setActiveField?.(name)}
          onBlur={() => setActiveField?.(null)}
          {...props}
          readOnly={readOnly}
          // isAllowed={(values) => {
          //   if (maxValue === undefined) return true;
          //   return +values.value <= +maxValue;
          // }}
          value={formattedValue}
          onValueChange={handleChange}
          thousandSeparator
          className={
            "h-10 bg-transparent outline-none border-none text-right text-sm w-full !font-semibold placeholder:!font-semibold"
          }
          decimalScale={precision}
        />

        {midContent}

        {!readOnly && (
          <div className="flex flex-col">
            <button
              tabIndex={-1}
              onMouseDown={(e) => {
                e.preventDefault();
                handleStep("up");
              }}
              className=" outline-none"
              aria-label="up"
            >
              <Icon
                icon={AltArrowUp}
                width={12}
                className="!text-default-600"
              />
            </button>

            <button
              tabIndex={-1}
              onMouseDown={(e) => {
                e.preventDefault();
                handleStep("down");
              }}
              className=" outline-none"
              aria-label="down"
            >
              <Icon
                icon={AltArrowDown}
                width={12}
                className="!text-default-600"
              />
            </button>
          </div>
        )}

        {endContent}
      </label>
      <span className="text-xs text-danger absolute -bottom-3 left-0 right-0 text-start">
        {errorMessage}
      </span>
    </div>
  );
};

export default memo(OrderFormInput);
