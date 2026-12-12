import { Slider, SliderProps } from "@heroui/react";
import classNames from "classnames";

interface Props extends Omit<SliderProps, "onChange"> {
  hasStep?: boolean;
  onChange?: (value: number | number[]) => void;
}

const CustomSlider = ({
  hasStep = true,
  onChange,
  maxValue = 1,
  step = 0.01,
  ...props
}: Props) => {
  const steps = [0, maxValue / 4, maxValue / 2, (3 * maxValue) / 4, maxValue];

  function inTheRange(step: number, v: number | number[] = 0) {
    if (typeof v === "number") {
      return v >= step;
    } else {
      return step > Math.min(...v) && step < Math.max(...v);
    }
  }


  return (
    <div
      className={classNames("relative w-full", {
        "opacity-60 cursor-not-allowed": props.isDisabled,
      })}
    >
      <Slider
        aria-label="slider"
        maxValue={maxValue}
        showTooltip={true}
        step={step}
        size={props.size ?? "sm"}
        {...props}
        onChange={(v) => {
          onChange?.(v); 
        }}
        renderThumb={(thumbProps) => (
          <div
            {...thumbProps}
            className="group p-1 top-1/2 bg-background border w-4 h-4 border-primary rounded-full cursor-grab relative z-10 data-[dragging=true]:cursor-grabbing flex justify-center items-center gap-0.5"
          >
            <span className="transition-transform  w-0.5 h-1.5 block bg-primary" />
            <span className="transition-transform  w-0.5 h-1.5 block bg-primary" />
          </div>
        )}
      />

      {hasStep && (
        <div className="absolute -z-0 left-0 right-0 top-1/2 -translate-y-1/2 flex justify-between px-0.5 ">
          {steps.map((s, index) => {
            return (
              <div
                role="button"
                onClick={() => {
                  onChange?.(s);
                }}
                key={s}
                className={classNames(
                  "w-8 h-8 flex items-center rounded-full cursor-pointer",
                  {
                    "justify-start": index === 0,
                    "justify-end": index === steps.length - 1,
                    "justify-center": index !== 0 && index !== steps.length - 1,
                  }
                )}
              >
                <div
                  role="button"
                  className={classNames(
                    "w-3 h-3 rounded-full  cursor-pointer",
                    {
                      "bg-primary": inTheRange(s, props.value),
                    },
                    {
                      "bg-content4 ": !inTheRange(s, props.value),
                    }
                  )}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomSlider;
