import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 10;

const STOCK_SYMBOLS = ['TSLA', 'NVDA', 'GOOGL', 'MSFT', 'AMD'];

const FALLBACK_QUOTES = STOCK_SYMBOLS.map((symbol) => ({
  symbol,
  name: symbol,
  price: null,
  change: null,
  changePercent: null,
  currency: 'USD',
  marketState: 'N/A',
  updatedAt: null,
}));

const withFallback = (reason: string) => NextResponse.json({
  quotes: FALLBACK_QUOTES,
  fallback: true,
  reason,
});

export async function GET(): Promise<NextResponse> {
  const symbols = STOCK_SYMBOLS.join(',');
  const baseUrl = process.env.STOCKS_QUOTES_URL
    ?? 'https://query1.finance.yahoo.com/v7/finance/quote';
  const url = `${baseUrl}?symbols=${symbols}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);

  try {
    const response = await fetch(
      url,
      { cache: 'no-store', signal: controller.signal },
    );

    if (!response.ok) {
      return withFallback(`Failed to fetch quotes: ${response.status}`);
    }

    const data = await response.json() as {
      quoteResponse?: { result?: Record<string, unknown>[] };
    };
    const results = data.quoteResponse?.result ?? [];

    if (!Array.isArray(results) || results.length === 0) {
      return withFallback('No quote data returned');
    }

    const quotes = results.map((quote) => {
      const item = quote as Record<string, unknown>;
      const regularMarketTime = typeof item.regularMarketTime === 'number'
        ? new Date(item.regularMarketTime * 1000).toISOString()
        : null;

      return {
        symbol: (item.symbol as string) ?? 'N/A',
        name: (item.longName as string)
          ?? (item.shortName as string)
          ?? (item.symbol as string)
          ?? 'Unknown',
        price: typeof item.regularMarketPrice === 'number'
          ? item.regularMarketPrice
          : null,
        change: typeof item.regularMarketChange === 'number'
          ? item.regularMarketChange
          : null,
        changePercent: typeof item.regularMarketChangePercent === 'number'
          ? item.regularMarketChangePercent
          : null,
        currency: (item.currency as string) ?? 'USD',
        marketState: (item.marketState as string) ?? 'N/A',
        updatedAt: regularMarketTime,
      };
    });

    return NextResponse.json({ quotes, fallback: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Failed to fetch live quotes', message);
    return withFallback(message);
  } finally {
    clearTimeout(timeout);
  }
}
