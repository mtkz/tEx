import * as React from "react";
import type { SVGProps } from "react";
const SvgChartIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={21}
    height={20}
    fill="none"
    {...props}
  >
    <path
      fill="#fff"
      fillRule="evenodd"
      d="M2.131 1.464C.667 2.93.667 5.286.667 10s0 7.071 1.464 8.535S5.952 20 10.666 20s7.072 0 8.536-1.465c1.464-1.464 1.464-3.821 1.464-8.535s0-7.071-1.464-8.536S15.38 0 10.666 0s-7.07 0-8.535 1.464M6.197 7.47a.75.75 0 0 0-1.06 1.06l2.292 2.293a1.75 1.75 0 0 0 2.475 0l1.586-1.586a.25.25 0 0 1 .353 0l2.013 2.013h-.69a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 .75-.75V9.5a.75.75 0 0 0-1.5 0v.69l-2.012-2.013a1.75 1.75 0 0 0-2.475 0L8.843 9.763a.25.25 0 0 1-.353 0z"
      clipRule="evenodd"
    />
  </svg>
);
export default SvgChartIcon;
