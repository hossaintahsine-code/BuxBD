export default async function handler(req, res) {
    const { username } = req.query;
    if (!username) {
        return res.status(400).json({ inGame: false, message: 'Username missing' });
    }

    try {
        // ১. ইউজারনেম থেকে রব্লক্স User ID বের করা
        const userRes = await fetch('https://roblox.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usernames: [username], excludeBannedUsers: true })
        });
        const userData = await userRes.json();

        if (!userData.data || userData.data.length === 0) {
            return res.status(404).json({ inGame: false, message: 'রব্লক্স ইউজার খুঁজে পাওয়া যায়নি!' });
        }

        const userId = userData.data[0].id;

        // ২. রব্লক্স Presence API দিয়ে চেক করা প্লেয়ার এখন গেমে আছে কি না
        const presenceRes = await fetch('https://roblox.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds: [userId] })
        });
        const presenceData = await presenceRes.json();

        // userPresenceType === 2 মানে হলো প্লেয়ার এখন ইন-গেম (খেলা করছে)
        const presenceType = presenceData.userPresences[0].userPresenceType;
        const isPlaying = presenceType === 2;

        return res.status(200).json({
            inGame: isPlaying,
            userId: userId,
            message: isPlaying ? 'প্লেয়ার এখন গেম খেলছে!' : 'প্লেয়ার এখন গেমের ভেতরে নেই।'
        });

    } catch (error) {
        return res.status(500).json({ inGame: false, message: 'চেক করতে সমস্যা হচ্ছে।' });
    }
}
