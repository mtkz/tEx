import * as React from "react";
import type { SVGProps } from "react";
const SvgGraphUpIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={20}
    height={20}
    fill="none"
    {...props}
  >
    <path
      fill="#fff"
      fillRule="evenodd"
      d="M1.464 1.464C0 2.93 0 5.286 0 10s0 7.071 1.464 8.535C2.93 20 5.286 20 10 20s7.071 0 8.535-1.465C20 17.072 20 14.715 20 10s0-7.071-1.465-8.536C17.072 0 14.715 0 10 0S2.929 0 1.464 1.464M11.75 8c0 .414.336.75.75.75h.69l-2.013 2.013a.25.25 0 0 1-.354 0L9.237 9.177a1.75 1.75 0 0 0-2.474 0L4.47 11.47a.75.75 0 1 0 1.06 1.06l2.293-2.293a.25.25 0 0 1 .354 0l1.586 1.586a1.75 1.75 0 0 0 2.474 0l2.013-2.012v.689a.75.75 0 0 0 1.5 0V8a.75.75 0 0 0-.75-.75h-2.5a.75.75 0 0 0-.75.75"
      clipRule="evenodd"
    />
  </svg>
);
export default SvgGraphUpIcon;
