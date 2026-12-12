export enum Channels {
  orders = "orders",
  trades = "trades",
  MarketTicker = "all@minitTicker_24"
}

export interface SocketMsgResponse<T> {
  channel: string;
  data: T;
  message: string;
  status: string;
}

export type ColumnsType = {
  name: string;
  uid: string;
  sortable?: boolean;
  defaultValue?: string;
  itemsList?: string[];
  dropdown?: boolean;
};

export interface TableDataRow {
  [key: string]: unknown;
  id: string | number;
}

export type SortDirection = "none" | "asc" | "desc";

export interface Error {
  code: number,
  message: string,
  details: [
    {
      "@type": string,
      additionalProp1: string,
      additionalProp2: string,
      additionalProp3: string
    }
  ] | []
}


export type PaginatedResponse<T, K extends string> = {
  pageCount: number;
  page: number;
  previousPage: number;
  nextPage: number;
} & {
  [key in K]: T[];
};

export interface Tag {
    id: string;
    slug: string;
    title: string;
}