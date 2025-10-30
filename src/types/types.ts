
/**
 * Raw Data from Binance API /ticker/24hr endpoint
 */
export interface BinanceRawTicker {
    symbol: string;
    priceChange: string;
    priceChangePercent: string;
    weightedAvgPrice: string;
    prevClosePrice: string;
    lastPrice: string;
    lastQty: string;
    bidPrice: string;
    bidQty: string;
    askPrice: string;
    askQty: string;
    openPrice: string;
    highPrice: string;
    lowPrice: string;
    volume: string;
    quoteVolume: string;
    openTime: number;
    closeTime: number;
    firstId: number;
    lastId: number;
    count: number;
}

/**
 * Clean data Interface
 */
export interface CryptoEntry {
    rank: number;
    ticker: string;
    name: string;
    price: number;
    priceChangePercent: number;

    websocketStreamName: string;

    flash: 'up' | 'down' | null;
}