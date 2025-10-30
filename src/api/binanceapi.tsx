import axios from 'axios';
import {BinanceRawTicker, CryptoEntry} from "../types/types";

/**
 * Fetch 100 cryptocurrencies.
 * @returns {Promise<CryptoEntry[]>}.
 */
export const fetchInitialCryptoData = async (): Promise<CryptoEntry[]> => {
    try {
        const url = 'https://api.binance.com/api/v3/ticker/24hr';

        const response = await axios.get<BinanceRawTicker[]>(url);
        const rawData = response.data;

        return rawData
            .filter(item => item.symbol.endsWith('USDT')) // We care only about USDT Prices
            .slice(0, 150)
            .map((item, index) => {
                const price = parseFloat(item.lastPrice);
                const change = parseFloat(item.priceChangePercent);

                return {
                    rank: index + 1,
                    ticker: item.symbol,
                    name: item.symbol.replace('USDT', ''),
                    price: price,
                    priceChangePercent: change,

                    websocketStreamName: item.symbol.toLowerCase() + '@ticker',

                    flash: null,
                };
            });

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error(`Error: ${error.message}. Status: ${error.response?.status}`);
            throw new Error('Cannot connect or Rate Limit.');
        } else {
            console.error('Something wrong:', error);
            throw new Error('Error occurred');
        }
    }
};