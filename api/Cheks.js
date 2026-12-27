export default async function handler(req, res) {
    const { username, placeId } = req.query;

    if (!username) {
        return res.status(400).json({ playing: false, error: 'Username required' });
    }

    try {
        // ১. ইউজারনেম থেকে আসল Roblox User ID বের করা
        const userRes = await fetch('https://roblox.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usernames: [username], excludeBannedUsers: true })
        });
        const userData = await userRes.json();

        if (!userData.data || userData.data.length === 0) {
            return res.status(200).json({ playing: false, reason: 'User not found' });
        }

        const userId = userData.data[0].id;

        // ২. ইউজার এখন গেমের ভেতরে (In-Game) আছে কি না তা চেক করা
        const presRes = await fetch('https://roblox.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds: [userId] })
        });
        const presData = await presRes.json();
        const presence = presData.userPresences[0];

        // userPresenceType === 2 মানে প্লেয়ার এখন গেম খেলছে (In-Game)
        const isInGame = presence.userPresenceType === 2;
        const isCorrectGame = placeId ? String(presence.placeId) === String(placeId) : true;

        return res.status(200).json({
            playing: isInGame && isCorrectGame,
            status: presence.userPresenceType,
            currentPlace: presence.placeId
        });

    } catch (error) {
        return res.status(500).json({ playing: false, error: 'Roblox API Error' });
    }
}
