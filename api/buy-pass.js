export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    const { gamepassUrl, expectedAmount } = req.body;
    const ROBLOX_COOKIE = process.env.ROBLOX_COOKIE;

    if (!ROBLOX_COOKIE) {
        return res.status(500).json({ success: false, error: 'Bot cookie not set in Vercel' });
    }

    // লিংক থেকে Gamepass ID বের করা
    const match = gamepassUrl.match(/game-pass\/(\d+)/);
    if (!match) {
        return res.status(400).json({ success: false, error: 'Invalid Gamepass Link!' });
    }
    const passId = match[1];

    try {
        // ১. Gamepass-এর দাম ও Product ID চেক করা
        const infoRes = await fetch(`https://roblox.com{passId}/product-info`);
        const info = await infoRes.json();

        if (!info || !info.ProductId) {
            return res.status(400).json({ success: false, error: 'Gamepass not found or not for sale!' });
        }
        if (Number(info.PriceInRobux) !== Number(expectedAmount)) {
            return res.status(400).json({ success: false, error: `Gamepass price must be exactly ${expectedAmount} Robux!` });
        }

        // ২. X-CSRF-TOKEN সংগ্রহ করা
        const csrfRes = await fetch('https://roblox.com', {
            method: 'POST',
            headers: { 'Cookie': `.ROBLOSECURITY=${ROBLOX_COOKIE}` }
        });
        const csrfToken = csrfRes.headers.get('x-csrf-token');

        // ৩. বট অ্যাকাউন্ট দিয়ে অটোমেটিক Gamepass কিনে নেওয়া
        const buyRes = await fetch(`https://roblox.com{info.ProductId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookie': `.ROBLOSECURITY=${ROBLOX_COOKIE}`,
                'x-csrf-token': csrfToken
            },
            body: JSON.stringify({
                expectedCurrency: 1,
                expectedPrice: info.PriceInRobux,
                expectedSellerId: info.Creator.Id
            })
        });

        const buyData = await buyRes.json();
        if (buyData.purchased) {
            return res.status(200).json({ success: true });
        } else {
            return res.status(400).json({ success: false, error: buyData.reason || 'Purchase failed (Check bot Robux balance)' });
        }
    } catch (error) {
        return res.status(500).json({ success: false, error: 'Server error during auto-purchase' });
    }
}
