import { convertKlineData, endpoints, getSecondsFromResolution, resolutions } from "@/utils";
import ApiRequest from "@/utils/apiRequest";
import { subscribeOnStream, unsubscribeFromStream } from "./streaming";

const configData = {
  supported_resolutions: resolutions,
  supports_timescale_marks: true,
  supports_time: false,
};

const lastBarsCache = new Map();

const datafeed = (marketConfig) => ({
  onReady: (cb) => {
    setTimeout(() => cb(configData), 0);
  },
  searchSymbols: (userInput, exchange, symbolType, onResultReadyCallback) => {
    console.log("[searchSymbols]: Method call", {
      userInput,
      exchange,
      symbolType,
    });
    const symbols = [
      {
        symbol: marketConfig.slug,
        full_name: marketConfig.name,
        description: marketConfig.name,
        exchange: "Cryptobase",
        ticker: marketConfig.slug,
        type: "bitcoin",
        currency_code: marketConfig.qoute,
      },
    ];
    setTimeout(() => onResultReadyCallback(symbols), 0);
  },
  resolveSymbol: (
    symbolName,
    onSymbolResolvedCallback,
    onResolveErrorCallback
  ) => {
    console.log("[resolveSymbol]: Method call", symbolName);
    if (symbolName !== marketConfig.slug) {
      return setTimeout(() => onResolveErrorCallback("Symbol not found"), 0);
    }

    const symbolStub = {
      name: marketConfig.name,
      currency_code: marketConfig.qoute,
      description: "",
      type: "bitcoin",
      session: "24x7",
      timezone: "Etc/UTC",
      ticker: marketConfig.slug,
      minmov: 1,
      pricescale: Math.pow(10, marketConfig.pricePrecision),
      has_intraday: true,
      intraday_multipliers: resolutions,
      supported_resolutions: resolutions,
      volume_precision: 8,
      data_status: "streaming",
    };

    return setTimeout(() => onSymbolResolvedCallback(symbolStub), 0);
  },

  getBars: (
    symbolInfo,
    resolution,
    periodParams,
    onHistoryCallback,
    onErrorCallback
  ) => {
    console.log("[getBars]: Method call", symbolInfo, resolution, periodParams);
    const { to, from, firstDataRequest } = periodParams;
    const period = getSecondsFromResolution(resolution);
    const params = { market: marketConfig.slug, resolution: period, from, to };

    return ApiRequest.get(endpoints.tvHistory, {
      params,
    })
      .then((data) => {
        if (data.s === "no_data") {
          onHistoryCallback([], { noData: true });
          return;
        }

        const bars = convertKlineData(data);

        if (firstDataRequest) {
          lastBarsCache.set(symbolInfo.full_name, {
            ...bars[bars.length - 1],
          });
        }
        return onHistoryCallback(bars, { noData: false });
      })
      .catch(() => {
        return onErrorCallback([], { noData: true });
      });
  },
  subscribeBars: (
    symbolInfo,
    resolution,
    onRealtimeCallback,
    subscriberUID,
    onResetCacheNeededCallback
  ) => {
    console.log("[subscribeBars]: Method call", {
      symbolInfo,
      resolution,
      subscriberUID,
    });
    subscribeOnStream(
      symbolInfo,
      resolution,
      onRealtimeCallback,
      subscriberUID,
      onResetCacheNeededCallback,
      lastBarsCache.get(symbolInfo.full_name)
    );
  },
  unsubscribeBars: (subscriberUID) => {
    console.log("[unsubscribeBars]: Method call", { subscriberUID });
    unsubscribeFromStream(subscriberUID);
  },
});

export default datafeed;
