const noblox = require('noblox.js');

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method Not Allowed' });
    }

    const { gamepassId, robuxAmount } = req.body;

    if (!gamepassId || !robuxAmount) {
        return res.status(400).json({ success: false, message: 'Gamepass ID এবং Robux পরিমাণ দিন।' });
    }

    try {
        await noblox.setCookie(process.env.ROBLOX_COOKIE);
        const passInfo = await noblox.getGamePassProductInfo(Number(gamepassId));

        if (!passInfo || passInfo.PriceInRobux !== Number(robuxAmount)) {
            return res.status(400).json({ success: false, message: 'গেমপাসের দাম সঠিক নয়!' });
        }

        await noblox.buy(passInfo.ProductId, Number(robuxAmount));
        return res.status(200).json({ success: true, message: 'সফল! আপনার গেমপাস কেনা হয়ে গেছে।' });

    } catch (error) {
        return res.status(500).json({ success: false, message: 'পেমেন্ট ব্যর্থ হয়েছে: ' + error.message });
    }
}
