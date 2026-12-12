import { memo, useCallback, useState } from "react";
import AsksBidsButton, { Side } from "./AsksBidsButton";

interface Props {
  onChange: (side: Side) => void;
}

const AsksBidsFilter = ({ onChange }: Props) => {
  const [side, setSide] = useState<Side>(Side.both);

  const handleClick = useCallback(
    (side: Side) => {
      setSide(side);
      onChange(side);
    },
    [onChange]
  );

  return (
    <div className="flex gap-2">
      <AsksBidsButton
        onClick={handleClick}
        type={Side.both}
        isSelected={side === Side.both}
      />
      <AsksBidsButton
        onClick={handleClick}
        type={Side.buy}
        isSelected={side === Side.buy}
      />
      <AsksBidsButton
        onClick={handleClick}
        type={Side.sell}
        isSelected={side === Side.sell}
      />
    </div>
  );
};

export default memo(AsksBidsFilter);
