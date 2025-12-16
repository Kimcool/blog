'use client';

import { useEffect, useMemo, useState } from 'react';

type StockQuote = {
  symbol: string;
  name: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  currency: string;
  marketState: string;
  updatedAt: string | null;
};

type StockResponse = {
  quotes?: StockQuote[];
  fallback?: boolean;
  reason?: string;
};

const REFRESH_INTERVAL_MS = 5_000;
const STOCK_SYMBOLS = ['TSLA', 'NVDA', 'GOOGL', 'MSFT', 'AMD'];

export default function StocksPage() {
  const [quotes, setQuotes] = useState<StockQuote[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);

  const fetchQuotes = async () => {
    try {
      setError(null);
      setIsFallback(false);
      setFallbackReason(null);
      const response = await fetch('/api/stocks', { cache: 'no-store' });

      if (!response.ok) {
        throw new Error('无法获取股票价格');
      }

      const data = await response.json() as StockResponse;
      setQuotes(data.quotes ?? []);
      setIsFallback(Boolean(data.fallback));
      setFallbackReason(data.reason ?? null);
      setLastUpdated(new Date().toISOString());
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    fetchQuotes();
    const interval = setInterval(fetchQuotes, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  const formattedUpdated = useMemo(() => (
    lastUpdated
      ? new Date(lastUpdated).toLocaleString()
      : '尚未更新'
  ), [lastUpdated]);

  return (
    <div
      className={[
        'mx-auto max-w-5xl px-4 py-12 text-neutral-900',
        'dark:text-neutral-100',
      ].join(' ')}
    >
      <h1 className="text-3xl font-semibold">实时股价看板</h1>
      <p className="mt-3 text-neutral-600 dark:text-neutral-400">
        每隔 5 秒抓取一次今日热门科技股的实时报价，覆盖特斯拉、英伟达、
        谷歌、微软和 AMD。
      </p>

      <div
        className={[
          'mt-8 rounded-lg border border-neutral-200 bg-white shadow-sm',
          'dark:border-neutral-800 dark:bg-neutral-900',
        ].join(' ')}
      >
        {(error || isFallback) && (
          <div
            className={[
              'flex flex-col gap-1 border-b border-neutral-200 px-4',
              'py-2 text-sm',
              'dark:border-neutral-800',
              error
                ? 'bg-red-50 text-red-700 dark:bg-red-950/40'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40',
            ].join(' ')}
          >
            {error && (
              <div>获取数据时出现问题：{error}</div>
            )}
            {isFallback && (
              <div>
                当前显示演示数据，无法连接实时行情源。
                {fallbackReason && ` 详细信息：${fallbackReason}`}
              </div>
            )}
          </div>
        )}

        <div
          className={[
            'flex flex-wrap items-center justify-between gap-4',
            'border-b border-neutral-200 px-4 py-3 text-sm text-neutral-600',
            'dark:border-neutral-800 dark:text-neutral-400',
          ].join(' ')}
        >
          <div>
            跟踪的股票：{STOCK_SYMBOLS.join(' / ')}
          </div>
          <div>
            最近更新：
            <span
              className={[
                'font-medium text-neutral-900',
                'dark:text-neutral-100',
              ].join(' ')}
            >
              {formattedUpdated}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table
            className={[
              'min-w-full divide-y divide-neutral-200 text-sm',
              'dark:divide-neutral-800',
            ].join(' ')}
          >
            <thead className="bg-neutral-50 dark:bg-neutral-950/40">
              <tr>
                <th
                  className={[
                    'px-4 py-3 text-left font-semibold text-neutral-700',
                    'dark:text-neutral-200',
                  ].join(' ')}
                >
                  股票
                </th>
                <th
                  className={[
                    'px-4 py-3 text-left font-semibold text-neutral-700',
                    'dark:text-neutral-200',
                  ].join(' ')}
                >
                  当前价格
                </th>
                <th
                  className={[
                    'px-4 py-3 text-left font-semibold text-neutral-700',
                    'dark:text-neutral-200',
                  ].join(' ')}
                >
                  涨跌
                </th>
                <th
                  className={[
                    'px-4 py-3 text-left font-semibold text-neutral-700',
                    'dark:text-neutral-200',
                  ].join(' ')}
                >
                  涨跌幅
                </th>
                <th
                  className={[
                    'px-4 py-3 text-left font-semibold text-neutral-700',
                    'dark:text-neutral-200',
                  ].join(' ')}
                >
                  市场状态
                </th>
                <th
                  className={[
                    'px-4 py-3 text-left font-semibold text-neutral-700',
                    'dark:text-neutral-200',
                  ].join(' ')}
                >
                  更新时间
                </th>
              </tr>
            </thead>
            <tbody
              className={[
                'divide-y divide-neutral-200',
                'dark:divide-neutral-800',
              ].join(' ')}
            >
              {quotes.map((quote) => {
                const isUp = (quote.change ?? 0) >= 0;
                const changeColor = isUp
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400';
                const changeCellClass = [
                  'whitespace-nowrap px-4 py-3 font-medium',
                  changeColor,
                ].join(' ');

                return (
                  <tr
                    key={quote.symbol}
                    className={[
                      'bg-white transition-colors hover:bg-neutral-50',
                      'dark:bg-neutral-900 dark:hover:bg-neutral-800/40',
                    ].join(' ')}
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                      {quote.name}{' '}
                      <span className="text-xs text-neutral-500">
                        ({quote.symbol})
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">
                      {quote.price !== null
                        ? `${quote.price.toFixed(2)} ${quote.currency}`
                        : '--'}
                    </td>
                    <td className={changeCellClass}>
                      {quote.change !== null
                        ? `${quote.change.toFixed(2)}`
                        : '--'}
                    </td>
                    <td className={changeCellClass}>
                      {quote.changePercent !== null
                        ? `${quote.changePercent.toFixed(2)}%`
                        : '--'}
                    </td>
                    <td
                      className={[
                        'whitespace-nowrap px-4 py-3 text-neutral-700',
                        'dark:text-neutral-300',
                      ].join(' ')}
                    >
                      {quote.marketState}
                    </td>
                    <td
                      className={[
                        'whitespace-nowrap px-4 py-3 text-neutral-700',
                        'dark:text-neutral-300',
                      ].join(' ')}
                    >
                      {quote.updatedAt
                        ? new Date(quote.updatedAt).toLocaleTimeString()
                        : '--'}
                    </td>
                  </tr>
                );
              })}

              {quotes.length === 0 && (
                <tr>
                  <td
                    className={[
                      'px-4 py-6 text-center text-neutral-600',
                      'dark:text-neutral-400',
                    ].join(' ')}
                    colSpan={6}
                  >
                    正在加载实时行情...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
