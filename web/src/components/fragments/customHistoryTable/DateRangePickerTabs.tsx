"use client";
import { useAppendToSearchParams } from "@/hooks";
import { getDateRangeUnix } from "@/utils";
import {
  DateRangePicker,
  DateValue,
  RangeValue,
  Tab,
  Tabs,
} from "@heroui/react";
import ArrowRight from "@iconify-icons/solar/arrow-right-outline";
import { Icon } from "@iconify/react";
import { getLocalTimeZone } from "@internationalized/date";
import { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { useTranslation } from "react-i18next";

interface Props {
  isDashboard?: boolean;
  selected: string;
  setSelected: (value: string) => void;
  calendarValue: RangeValue<DateValue> | null;
  setCalendarValue: (value: RangeValue<DateValue> | null) => void;
}

export default function DateRangePickerTabs({
  isDashboard = false,
  calendarValue,
  selected,
  setCalendarValue,
  setSelected,
}: Props) {
  const CalenderRef = useRef<HTMLDivElement | null>(null);
  const { t } = useTranslation('table');

  const dateList = ["1-day", "3-day", "1-week", "1-month", "time"];

  const startLabelRef = useRef<HTMLElement | null>(null);
  const endLabelRef = useRef<HTMLElement | null>(null);
  const startRootRef = useRef<ReturnType<typeof createRoot> | null>(null);
  const endRootRef = useRef<ReturnType<typeof createRoot> | null>(null);
  const isManualTabChange = useRef(false);

  const start = calendarValue?.start?.toDate(getLocalTimeZone());
  const end = calendarValue?.end?.toDate(getLocalTimeZone());

  const rangeTime =
    selected === "time" && start && end
      ? getDateRangeUnix("time", { startDate: start, endDate: end })
      : getDateRangeUnix(selected);

  useEffect(() => {
    if (CalenderRef.current) {
      const startInputElement = CalenderRef.current.querySelector(
        '[data-slot="start-input"]'
      ) as HTMLElement | null;
      const endInputElement = CalenderRef.current.querySelector(
        '[data-slot="end-input"]'
      ) as HTMLElement | null;
      const separatorElement = CalenderRef.current.querySelector(
        '[data-slot="separator"]'
      ) as HTMLElement | null;

      const segmentElements = CalenderRef.current.querySelectorAll(
        '[data-slot="segment"]'
      );

      // 🔁 Hide or show segment elements based on calendarValue
      segmentElements.forEach((el) => {
        if (calendarValue) {
          (el as HTMLElement).style.display = "";
        } else {
          (el as HTMLElement).style.display = "none";
        }
      });

      if (
        separatorElement &&
        !separatorElement.querySelector("#separatorElementIcon")
      ) {
        separatorElement.innerHTML = "";

        const div = document.createElement("div");
        div.id = "separatorElementIcon";
        separatorElement.appendChild(div);

        const root = createRoot(div);
        root.render(
          <Icon icon={ArrowRight} className="!text-default-500 text-xs rtl:rotate-180" />
        );
      }

      if (!calendarValue) {
        // Append start label
        if (
          startInputElement &&
          !startInputElement.querySelector('[data-appended="start-label"]')
        ) {
          const div = document.createElement("div");
          div.setAttribute("data-appended", "start-label");
          startInputElement.appendChild(div);

          const root = createRoot(div);
          root.render(
            <span className="text-default-600 block shrink-0 whitespace-nowrap">
              {t('startDate')}
            </span>
          );

          startLabelRef.current = div;
          startRootRef.current = root;
        }

        // Append end label
        if (
          endInputElement &&
          !endInputElement.querySelector('[data-appended="end-label"]')
        ) {
          const div = document.createElement("div");
          div.setAttribute("data-appended", "end-label");
          endInputElement.appendChild(div);

          const root = createRoot(div);
          root.render(
            <span className="text-default-600 block shrink-0 whitespace-nowrap">
              {t(`endDate`)}
            </span>
          );

          endLabelRef.current = div;
          endRootRef.current = root;
        }
      } else {
        // Remove start label
        if (
          startLabelRef.current &&
          startInputElement?.contains(startLabelRef.current)
        ) {
          startRootRef.current?.unmount();
          startInputElement.removeChild(startLabelRef.current);
          startLabelRef.current = null;
          startRootRef.current = null;
        }

        // Remove end label
        if (
          endLabelRef.current &&
          endInputElement?.contains(endLabelRef.current)
        ) {
          endRootRef.current?.unmount();
          endInputElement.removeChild(endLabelRef.current);
          endLabelRef.current = null;
          endRootRef.current = null;
        }
      }
    }
  }, [calendarValue, CalenderRef, selected]);

  // 1. If calendarValue is set, automatically select 'time'
  useEffect(() => {
    if (calendarValue && selected !== "time") {
      setSelected("time");
    }
  }, [calendarValue]);

  // 2. If user manually changes selected away from 'time', clear calendarValue
  useEffect(() => {
    if (selected !== "time" && calendarValue && isManualTabChange.current) {
      setCalendarValue(null);
    }

    // Reset the manual flag after handling
    isManualTabChange.current = false;
  }, [selected]);

  useAppendToSearchParams([
    { key: "startDate", value: rangeTime?.startDate.toString() },
    { key: "endDate", value: rangeTime?.endDate.toString() },
  ]);

  return (
    <div
      className={
        "flex gap-4 items-center mdDesktop:w-fit flex-col mdDesktop:flex-row w-full"
      }
    >
      <div className="flex flex-col ">
        {isDashboard && (
          <span className="ml-2 text-xs text-default-600 mb-1 text-start">
            {t("table:time")}
          </span>
        )}
        <Tabs
          aria-label="dateOptions"
          selectedKey={selected}
          onSelectionChange={(key) => {
            isManualTabChange.current = true;
            setSelected(key.toString());
          }}
          variant="light"
          classNames={{
            tab: "[&>span]:data-[selected]:bg-content3",
          }}
        >
          {dateList.map((date) => (
            <Tab
              className="capitalize"
              key={date}
              title={t(`shortcutTimes.${date}`)}
            />
          ))}
        </Tabs>
      </div>

      <div ref={CalenderRef} className={" flex flex-col w-full mdDesktop:w-80"}>
        {isDashboard && (
          <span className="text-xs text-default-600 mb-1 text-start">
            {t("common:date-range")}
          </span>
        )}
        <DateRangePicker
          aria-label="datePicker"
          id="datePicker"
          timeInputProps={{ color: "danger" }}
          onChange={setCalendarValue}
          visibleMonths={2}
          classNames={{
            innerWrapper:
              "[&>[data-slot='start-input']]:!h-fit [&>[data-slot='end-input']]:!h-fit",
            inputWrapper:
              "bg-content3 hover:bg-content3 !text-white flex items-center",
            input: "text-white",
            selectorIcon: "text-default-foreground",
          }}
        />
      </div>

      {/* <p className="text-default-500 text-sm">
                {value && value.start}
            </p> */}
    </div>
  );
}
