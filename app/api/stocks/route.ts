import { NextResponse } from 'next/server';

const STOCK_SYMBOLS = ['TSLA', 'NVDA', 'GOOGL', 'MSFT', 'AMD'];

export async function GET(): Promise<NextResponse> {
  const symbols = STOCK_SYMBOLS.join(',');
  const baseUrl = 'https://query1.finance.yahoo.com/v7/finance/quote';
  const url = `${baseUrl}?symbols=${symbols}`;

  try {
    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch quotes' },
        { status: response.status },
      );
    }

    const data = await response.json() as {
      quoteResponse?: { result?: Record<string, unknown>[] };
    };
    const results = data.quoteResponse?.result ?? [];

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

    return NextResponse.json({ quotes });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    );
  }
}
