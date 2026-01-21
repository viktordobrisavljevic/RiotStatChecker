const setThemeAttributes = () => {
    const currentTheme = localStorage.getItem("theme");
    const stats = document.querySelector(".user-stats");
    const history = document.querySelector(".user-history");
}

document.addEventListener("DOMContentLoaded", () => {
    const userId = sessionStorage.getItem("userId");
    const region = sessionStorage.getItem("region");

    setThemeAttributes();
    getProfile(userId, region);
    getStats(userId, region);
    getHistory(userId, region);
});

async function getProfile(userId, region) {
    const profile = await fetch(`https://${Regions[region]}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${userId}?api_key=${config.RIOT_API_KEY}`);
    const res = await profile.json();
    const profileLevel = res.summonerLevel;
    const profileIcon = res.profileIconId;

    renderProfile(profileLevel, profileIcon);
}

async function getStats(userId, region) {
    const stats = await fetch(`https://${Regions[region]}.api.riotgames.com/lol/league/v4/entries/by-puuid/${userId}?api_key=${config.RIOT_API_KEY}`);
    const res = await stats.json();
    console.log(res);

    let solo = null;
    let flex = null;

    for (const { queueType, tier, leaguePoints, wins, losses } of res) {
        if (queueType === "RANKED_SOLO_5x5") {
            solo = {
                tier,
                leaguePoints,
                wins,
                losses
            }
            console.log(solo);
        }
        else {
            flex = {
                tier,
                leaguePoints,
                wins,
                losses
            }
            console.log(flex);
        }
    }

    renderStats(solo, flex);
}

async function getHistory(userId, region) {
    const queues = await fetch("data/queues.json");
    const queueList = await queues.json();

    const games = await fetch(`https://europe.api.riotgames.com/lol/match/v5/matches/by-puuid/${userId}/ids?start=0&count=10&api_key=${config.RIOT_API_KEY}`);
    const res = await games.json();

    const matches = await Promise.all(
        res.map(id => fetch(`https://europe.api.riotgames.com/lol/match/v5/matches/${id}?api_key=${config.RIOT_API_KEY}`)
            .then(r => r.json()))
    );

    console.log(matches);

    const historyData = [];

    for (let match of matches) {
        const { queueId, gameDuration, gameEndTimestamp } = match.info;
        const player = match.info.participants.find(p => p.puuid === userId);

        const gameOutcome = () => {
            if (gameDuration <= 210) {
                return outcome = "Remake";
            }
            else {
                return player.win ? "Victory" : "Defeat";
            }
        }

        const queueType = () => {
            const queue = queueList.find(q => q.queueId === queueId);
            if (queue) {
                return {
                    name: queue.map,
                    description: queue.description || "Unknown queue",
                };
            }
            else {
                return { name: "Unknown map", description: "Unknown queue" };
            }
        }

        const data = {
            champion: player.championName,
            kda: `${player.kills} / ${player.deaths} / ${player.assists}`,
            mode: queueType(),
            duration: (gameDuration / 60).toFixed(1),
            timestamp: gameEndTimestamp,
            role: player.teamPosition,
            outcome: gameOutcome(),
        };


        historyData.push(data);
    }

    console.log(historyData);
    renderHistory(historyData);
}

const renderProfile = (profileLevel, profileIcon) => {
    const profileName = sessionStorage.getItem("name");
    const profileTag = sessionStorage.getItem("tagline");
    const profileRegion = sessionStorage.getItem("region");
    const avatar = document.querySelector(".user-avatar");
    const name = document.querySelector(".user-name");

    const icon = document.createElement("img");
    icon.src = `../images/profileicon/${profileIcon}.png`;
    avatar.appendChild(icon);

    const username = document.createElement("p");
    username.textContent = profileName + " #" + profileTag;
    name.appendChild(username);

    const level = document.createElement("p");
    level.textContent = "Level: " + profileLevel;
    name.appendChild(level);
}

const renderStats = (solo, flex) => {
    const rankIcon = document.querySelector(".user-rank");
    const rank = document.querySelector(".user-lp");
    const winloss = document.querySelector(".user-winloss");

    const division = document.createElement("img");
    division.src = `../images/ranks/Rank=${solo.tier}.png`;
    rankIcon.appendChild(division);

    const winrate = Math.ceil((100 / (solo.wins + solo.losses)) * solo.wins);
    const p1 = document.createElement("p");
    const p2 = document.createElement("p");
    const p3 = document.createElement("p");
    p1.textContent = solo.tier + " " + solo.leaguePoints + " LP";
    p2.textContent = solo.wins + "W " + solo.losses + "L";
    p3.textContent = "Win rate: " + winrate + "%";

    rank.appendChild(p1);
    winloss.appendChild(p2);
    winloss.appendChild(p3);
}

const renderHistory = (historyData) => {
    const history = document.querySelector(".user-history");
    history.innerHTML = `
        <h1>Recent games</h1>
    `;

    historyData.forEach(game => {
        history.innerHTML += `
            <div class="user-game ${game.outcome.toLowerCase()}">
                <div class="user-champ">
                    <img src=../images/tiles/${game.champion}_0.jpg alt="${game.champion}">
                </div>
                <div class="game-outcome">
                    <p>${game.outcome}</p>
                </div>
                <div class="game-mode">
                    <p>${game.mode.description} <br>(${game.mode.name})</p>
                </div>
                <div class="user-score">
                    <p>${game.kda}</p>
                </div>
            </div>
        `;
    });
}