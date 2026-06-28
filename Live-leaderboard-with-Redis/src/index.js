import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis( process.env.REDIS_URL || "redis://localhost:6379");


// Increment post views

app.post("/post/:id/view", async (req, res) => {
    const views = await redis.incr(`post:${req.params.id}:views`);
    res.json({
        postId: req.params.id,
        totalViews: views
    });

});

/*
{
    "userId":"jay",
    "points":50
}
*/

app.post("/leaderboard/score", async (req, res) => {
    const { userId, points } = req.body;
    const score = await redis.zincrby(
        "leaderboard",
        points,
        userId
    );

    res.json({
        userId,
        score
    });

});


// Top 10
app.get("/leaderboard", async (req, res) => {

    const leaders = await redis.zrevrange(
        "leaderboard",
        0,
        9,
        "WITHSCORES"
    );
    const result = [];
    for (let i = 0; i < leaders.length; i += 2) {

        result.push({
            rank: i / 2 + 1,
            user: leaders[i],
            score: Number(leaders[i + 1])
        });

    }

    res.json(result);

});



// Get user rank
app.get("/leaderboard/:userId/rank", async (req, res) => {

    const rank = await redis.zrevrank(
        "leaderboard",
        req.params.userId
    );

    if (rank === null) {

        return res.status(404).json({
            message: "User not found"
        });

    }

    res.json({
        user: req.params.userId,
        rank: rank + 1
    });

});

app.listen(3000, () => {

    console.log("Server running on http://localhost:3000");

});