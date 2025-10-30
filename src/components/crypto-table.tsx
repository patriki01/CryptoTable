import React, {useState, useMemo, useEffect} from 'react';
import {
    useReactTable,
    getCoreRowModel,
    type ColumnDef,
} from '@tanstack/react-table';
import { Table, TableHead, TableRow, TableHeaderCell, TableBody, TableDataCell } from './table';
import {CryptoEntry} from "../types/types";
import {fetchInitialCryptoData} from "../api/binanceapi";

type SortConfig = { column: keyof CryptoEntry; direction: 'asc' | 'desc'; };

const SORT_OPTIONS: { label: string; value: keyof CryptoEntry }[] = [
    { label: 'Rank', value: 'rank' },
    { label: 'Zkratka', value: 'ticker' },
    { label: 'Cena', value: 'price' },
    { label: 'Změna 24h', value: 'priceChangePercent' },
];

const CryptoTable = () => {
    const [cryptoData, setCryptoData] = useState<CryptoEntry[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [filterText, setFilterText] = useState<string>('');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ column: 'rank', direction: 'asc' });

    useEffect(() => {
        fetchInitialCryptoData()
            .then(data => {
                setCryptoData(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, []);

    const filteredAndSortedData = useMemo(() => {
        let data = [...cryptoData];

        if (filterText) {
            const lowerCaseFilter = filterText.toLowerCase();
            data = data.filter(item =>
                item.name.toLowerCase().includes(lowerCaseFilter) ||
                item.ticker.toLowerCase().includes(lowerCaseFilter)
            );
        }

        if (sortConfig.column) {
            data.sort((a, b) => {
                const aValue = a[sortConfig.column];
                const bValue = b[sortConfig.column];

                if (aValue === null || bValue === null) return 0;

                let comparison = 0;
                if (aValue > bValue) comparison = 1;
                else if (aValue < bValue) comparison = -1;

                return sortConfig.direction === 'asc' ? comparison : comparison * -1;
            });
        }

        return data;
    }, [cryptoData, filterText, sortConfig]);

    useEffect(() => {
        if (cryptoData.length === 0) return;

        const streams = cryptoData.slice(0, 5).map(item => item.websocketStreamName).join('/');
        const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.data) {
                handleWebsocketUpdate(data.data);
            }
        };

        return () => {
            ws.close();
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cryptoData.length]);

    const handleWebsocketUpdate = (update: { ticker: string, price: string }) => {
        const ticker = update.ticker;
        const newPrice = parseFloat(update.price);

        setCryptoData(prevData => prevData.map(item => {
            if (item.ticker === ticker) {
                const oldPrice = item.price;
                let flashStatus: 'up' | 'down' | null = null;

                if (newPrice > oldPrice) {
                    flashStatus = 'up';
                } else if (newPrice < oldPrice) {
                    flashStatus = 'down';
                }
                if (flashStatus) {
                    setTimeout(() => {
                        setCryptoData(d => d.map(dItem =>
                            dItem.ticker === ticker ? { ...dItem, flash: null } : dItem
                        ));
                    }, 500);
                }

                return {
                    ...item,
                    price: newPrice,
                    flash: flashStatus
                };
            }
            return item;
        }));
    };
    const columns = useMemo<ColumnDef<CryptoEntry>[]>(() => [
        {
            header: 'Rank',
            accessorKey: 'rank',
            size: 20,
            cell: info => <div className="font-medium">{info.getValue<number>()}</div>
        },
        {
            header: 'Zkratka',
            accessorKey: 'ticker',
            size: 10,
            cell: info => <div className="font-semibold text-blue-600">{info.getValue<string>()}</div>
        },
        { header: 'Název', accessorKey: 'name', size: 10 },
        {
            header: 'Cena',
            accessorKey: 'price',
            meta: { headerClass: 'text-right' },
            cell: info => {
                const formattedPrice = info.getValue<number>().toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });
                return (
                    <div className="font-mono text-right">
                        {formattedPrice} USDT
                    </div>
                );
            },
            size: 10
        },
        {
            header: 'Změna 24h',
            accessorKey: 'priceChangePercent',
            cell: info => {
                const percent = info.getValue<number>();
                const colorClass = percent >= 0 ? 'text-green-600' : 'text-red-600';
                return (
                    <span className={`font-bold text-right block w-full ${colorClass}`}>
                        {info.row.original.priceChangePercent.toFixed(2)}%
                    </span>
                );
            },
            size: 10
        },
    ], []);

    const table = useReactTable({
        data: filteredAndSortedData,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    if (error) return <div className="text-center p-8 text-xl font-semibold text-red-600">Chyba: {error}</div>;
    if (loading) {
        return (
            <div
                className="min-h-screen flex items-center justify-center bg-cover bg-fixed"
                style={{ backgroundImage: "url('/goldcoin.jpg')" }}
            >
                <div className="p-8 bg-white/90 rounded-xl shadow-2xl">
                    <p className="text-xl font-semibold text-blue-600">Načítám data kryptoměn... ⏳</p>
                </div>
            </div>
        );
    }
    return (
        <div className="min-h-screen p-4" style={{backgroundImage: "url('/goldcoin.jpg')"}}>
        <div className="max-w-4xl mx-auto p-6 md:p-8 rounded-xl shadow-2xl mt-8 bg-white" >
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 pb-2 mb-6 border-b-2 border-gray-200">
                Budget CoinMarketCap
            </h1>

            <div className="flex flex-wrap gap-4 md:gap-6 mb-8 p-4 bg-gray-100 rounded-lg shadow-inner">
                <div className="flex items-center space-x-2">
                    <label htmlFor="filter-input" className="font-medium text-gray-700">Filtr:</label>
                    <input
                        id="filter-input"
                        type="text"
                        placeholder="BTC"
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition duration-150"
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                    />
                </div>

                <div className="flex items-center space-x-2">
                    <label htmlFor="sort-column" className="font-medium text-gray-700">Seřadit dle:</label>
                    <select
                        id="sort-column"
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition duration-150"
                        value={sortConfig.column}
                        onChange={(e) => setSortConfig(prev => ({ ...prev, column: e.target.value as keyof CryptoEntry }))}
                    >
                        {SORT_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={() => setSortConfig(prev => ({
                            ...prev,
                            direction: prev.direction === 'asc' ? 'desc' : 'asc'
                        }))}
                        className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-150 shadow-md"
                    >
                        {sortConfig.direction === 'asc' ? '⬆️ Vzestupně' : '⬇️ Sestupně'}
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto shadow-lg rounded-lg">
                <Table>
                    <TableHead>
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map(header => (
                                    <TableHeaderCell key={header.id} header={header} />
                                ))}
                            </tr>
                        ))}
                    </TableHead>

                    <TableBody>
                        {table.getRowModel().rows.map(row => (
                            <TableRow
                                key={row.id}
                                className={`
                                  transition-colors duration-500 ease-in-out hover:bg-gray-50
                                  ${row.original.flash === 'up' ? 'bg-green-200' :
                                    row.original.flash === 'down' ? 'bg-red-200' : ''
                                }
                                `}
                            >
                                {row.getVisibleCells().map(cell => (
                                    <TableDataCell key={cell.id} cell={cell} />
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>

                </Table>
            </div>

            <p className="mt-4 text-sm text-gray-500">
                Zobrazeno {filteredAndSortedData.length} z {cryptoData.length} celkem.
            </p>
        </div>
        </div>
    );
};

export default CryptoTable;