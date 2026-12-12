import OrderHistoryTable from "../../../fragments/customHistoryTable/OrderHistoryTable";

const OpenOrder = () => {
  return <OrderHistoryTable selectedTab="TRADE" type="spot" />;
};

export default OpenOrder;
