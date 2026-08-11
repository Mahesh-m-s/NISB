const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { db, initDb } = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

// Initialize Database
initDb();

// Helper helper to broadcast real-time state updates
function broadcastUpdate(type = 'STATE_CHANGED', payload = {}) {
  io.emit('event_update', { type, payload, timestamp: Date.now() });
}

// ------------------------------------------------------------------
// AUTH & TEAM ENDPOINTS
// ------------------------------------------------------------------

// Login Team
app.post('/api/auth/login', (req, res) => {
  const { teamName, passcode } = req.body;
  db.get(`SELECT * FROM teams WHERE name = ? AND passcode = ?`, [teamName, passcode], (err, team) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!team) return res.status(401).json({ error: 'Invalid team name or passcode' });
    
    // Parse JSON members
    team.members = JSON.parse(team.members || '[]');
    res.json({ success: true, team });
  });
});

// Get All Teams (for team selector on login)
app.get('/api/teams/list', (req, res) => {
  db.all(`SELECT id, name FROM teams ORDER BY name ASC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get Team Full Profile
app.get('/api/teams/:id', (req, res) => {
  const teamId = req.params.id;
  db.get(`SELECT * FROM teams WHERE id = ?`, [teamId], (err, team) => {
    if (err || !team) return res.status(404).json({ error: 'Team not found' });
    
    team.members = JSON.parse(team.members || '[]');
    
    // Fetch submissions
    db.all(`SELECT question_id, is_correct, time_delta FROM submissions WHERE team_id = ?`, [teamId], (err2, subs) => {
      if (err2) subs = [];
      team.submissions = subs;
      res.json(team);
    });
  });
});

// ------------------------------------------------------------------
// QUESTIONS ENDPOINTS
// ------------------------------------------------------------------

// Get Questions for an Island for a specific team
app.get('/api/questions/island/:islandId', (req, res) => {
  const islandId = parseInt(req.params.islandId);
  const teamId = req.query.teamId;

  db.all(`SELECT * FROM questions WHERE island_id = ? ORDER BY sequence_num ASC`, [islandId], (err, questions) => {
    if (err) return res.status(500).json({ error: err.message });

    const formattedQuestions = questions.map(q => ({
      ...q,
      options: q.options ? JSON.parse(q.options) : null,
      correct_answer: undefined, // Hide correct answer from client!
      hidden_wrong_option: undefined
    }));

    if (!teamId) {
      return res.json(formattedQuestions);
    }

    // Attach submission status for this team
    db.all(`SELECT question_id, is_correct, user_answer FROM submissions WHERE team_id = ? AND island_id = ?`, [teamId, islandId], (err2, subs) => {
      const subMap = {};
      (subs || []).forEach(s => { subMap[s.question_id] = s; });

      const result = formattedQuestions.map(q => ({
        ...q,
        is_submitted: !!subMap[q.id],
        is_correct: subMap[q.id] ? subMap[q.id].is_correct : null,
        user_answer: subMap[q.id] ? subMap[q.id].user_answer : null
      }));

      res.json(result);
    });
  });
});

// ------------------------------------------------------------------
// PRE-ROUND GK QUESTION SUBMISSION
// ------------------------------------------------------------------

app.post('/api/preround/submit', (req, res) => {
  const { teamId, islandId, selectedOption } = req.body;

  const preQuestionId = `L${islandId}-PRE`;

  db.get(`SELECT * FROM questions WHERE id = ?`, [preQuestionId], (err, q) => {
    if (err || !q) return res.status(400).json({ error: 'Pre-round question not found' });

    db.get(`SELECT * FROM teams WHERE id = ?`, [teamId], (err2, team) => {
      if (err2 || !team) return res.status(404).json({ error: 'Team not found' });

      const isCorrect = selectedOption.toUpperCase() === q.correct_answer.toUpperCase();
      let journeyTimeDelta = 0;
      let rewardEarned = 0;
      let message = '';
      let isHiddenWrong = false;

      // Island specific reward logic
      if (islandId === 1) { // Lotus Island -> Athena's Scroll (1 free extra hint)
        if (isCorrect) {
          rewardEarned = 1;
          message = "Correct! You unlocked Athena's Scroll (+1 Free Hint on Island 1).";
        } else {
          message = "Incorrect. No reward earned for Island 1 pre-round.";
        }
        db.run(`UPDATE teams SET lotus_reward_earned = ?, preround_1_attempted = 1 WHERE id = ?`, [rewardEarned, teamId]);
      } 
      else if (islandId === 2) { // Cyclop's Island -> Cyclops Eye (Eliminate 1 wrong option in Island 2)
        if (isCorrect) {
          rewardEarned = 1;
          message = "Correct! You unlocked the Cyclops Eye (Eliminate 1 wrong option on an Island 2 MCQ).";
        } else {
          message = "Incorrect. No reward earned for Island 2 pre-round.";
        }
        db.run(`UPDATE teams SET cyclop_reward_earned = ?, preround_2_attempted = 1 WHERE id = ?`, [rewardEarned, teamId]);
      } 
      else if (islandId === 3) { // Sirens Island -> Hermes' Sandals (-2 Years) OR Hidden Wrong (+3 Years)
        const hiddenOption = q.hidden_wrong_option; // e.g. 'B'
        if (isCorrect) {
          rewardEarned = 1;
          journeyTimeDelta = -2.0; // Reduces 2 years
          message = "Correct! Hermes' Sandals saved you 2.0 years of journey time!";
        } else if (selectedOption.toUpperCase() === hiddenOption.toUpperCase()) {
          isHiddenWrong = true;
          journeyTimeDelta = 3.0; // Penalizes 3 years!
          message = "Oh no! You selected the Hidden Siren Trap! +3.0 years added to journey time!";
        } else {
          message = "Incorrect. No reward earned for Island 3 pre-round.";
        }
        const newTime = Math.max(0, team.journey_time + journeyTimeDelta);
        db.run(`UPDATE teams SET sirens_reward_earned = ?, journey_time = ?, preround_3_attempted = 1 WHERE id = ?`, [rewardEarned, newTime, teamId]);
      } 
      else if (islandId === 4) { // Witch's Island -> The Blessing
        if (isCorrect) {
          rewardEarned = 1;
          message = "Correct! You earned The Blessing! Select your reward benefit below.";
        } else {
          message = "Incorrect. No reward earned for Island 4 pre-round.";
        }
        db.run(`UPDATE teams SET witch_reward_earned = ?, preround_4_attempted = 1 WHERE id = ?`, [rewardEarned, teamId]);
      }

      broadcastUpdate('PREROUND_SUBMITTED', { teamId, islandId, isCorrect });

      res.json({
        success: true,
        isCorrect,
        isHiddenWrong,
        journeyTimeDelta,
        rewardEarned: !!rewardEarned,
        message,
        correctAnswer: q.correct_answer
      });
    });
  });
});

// Island 4 Witch Blessing Choice Selection
app.post('/api/preround/witch-choice', (req, res) => {
  const { teamId, choice } = req.body; // 'bypass' or 'time'
  
  db.get(`SELECT * FROM teams WHERE id = ?`, [teamId], (err, team) => {
    if (err || !team) return res.status(404).json({ error: 'Team not found' });
    if (!team.witch_reward_earned) return res.status(400).json({ error: 'Witch reward not earned' });

    let newTime = team.journey_time;
    if (choice === 'time') {
      newTime = Math.max(0, team.journey_time - 3.0);
    }

    db.run(`UPDATE teams SET witch_reward_choice = ?, journey_time = ? WHERE id = ?`, [choice, newTime, teamId], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      broadcastUpdate('WITCH_CHOICE_SAVED', { teamId, choice });
      res.json({ success: true, choice, newJourneyTime: newTime });
    });
  });
});

// ------------------------------------------------------------------
// QUESTION SUBMISSION & SCORING ENDPOINT
// ------------------------------------------------------------------

app.post('/api/questions/submit', (req, res) => {
  const { teamId, questionId, userAnswer } = req.body;

  db.get(`SELECT * FROM questions WHERE id = ?`, [questionId], (err, q) => {
    if (err || !q) return res.status(404).json({ error: 'Question not found' });

    db.get(`SELECT * FROM teams WHERE id = ?`, [teamId], (err2, team) => {
      if (err2 || !team) return res.status(404).json({ error: 'Team not found' });

      // Clean answers for non-MCQ
      const cleanUserAns = userAnswer.trim().toLowerCase();
      const cleanCorrectAns = q.correct_answer.trim().toLowerCase();
      
      const isCorrect = (q.type === 'mcq')
        ? (userAnswer.trim().toUpperCase() === q.correct_answer.trim().toUpperCase())
        : (cleanUserAns === cleanCorrectAns);

      // Scoring per island:
      // Island 1: Correct = -0.5, Incorrect = +2.0
      // Island 2: Correct = -1.0, Incorrect = +1.5
      // Island 3: Correct = -1.5, Incorrect = +1.0
      // Island 4: Correct = -2.0, Incorrect = +0.5
      let delta = 0;
      if (q.island_id === 1) delta = isCorrect ? -0.5 : 2.0;
      else if (q.island_id === 2) delta = isCorrect ? -1.0 : 1.5;
      else if (q.island_id === 3) delta = isCorrect ? -1.5 : 1.0;
      else if (q.island_id === 4) delta = isCorrect ? -2.0 : 0.5;

      const timeBefore = team.journey_time;
      const timeAfter = Math.max(0, parseFloat((timeBefore + delta).toFixed(2)));

      // Record Submission
      const now = Date.now();
      db.run(
        `INSERT INTO submissions (team_id, question_id, island_id, user_answer, is_correct, time_before, time_after, time_delta, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [teamId, questionId, q.island_id, userAnswer, isCorrect ? 1 : 0, timeBefore, timeAfter, delta, now]
      );

      // Update team journey time
      db.run(`UPDATE teams SET journey_time = ? WHERE id = ?`, [timeAfter, teamId]);

      // Check if all questions on this island are completed to unlock next island
      db.all(`SELECT DISTINCT question_id FROM submissions WHERE team_id = ? AND island_id = ? AND question_id NOT LIKE '%-PRE'`, [teamId, q.island_id], (err3, doneSubs) => {
        const attemptedCount = doneSubs ? doneSubs.length : 0;
        
        let islandComplete = false;
        let nextUnlocked = team.islands_unlocked;

        if ((q.island_id === 1 && attemptedCount >= 4) ||
            (q.island_id === 2 && attemptedCount >= 4) ||
            (q.island_id === 3 && attemptedCount >= 3) ||
            (q.island_id === 4 && attemptedCount >= 3)) {
          islandComplete = true;
          if (q.island_id < 4) {
            nextUnlocked = Math.max(team.islands_unlocked, q.island_id + 1);
          } else {
            // Completed all 4 islands!
            db.run(`UPDATE teams SET is_completed = 1, end_time = ? WHERE id = ?`, [now, teamId]);
          }
          db.run(`UPDATE teams SET islands_unlocked = ? WHERE id = ?`, [nextUnlocked, teamId]);
        }

        broadcastUpdate('QUESTION_SUBMITTED', { teamId, questionId, isCorrect, delta, timeAfter });

        res.json({
          success: true,
          isCorrect,
          timeBefore,
          timeAfter,
          timeDelta: delta,
          explanation: q.explanation,
          islandComplete,
          nextUnlocked
        });
      });
    });
  });
});

// ------------------------------------------------------------------
// WITCH SIT-OUT SELECTION
// ------------------------------------------------------------------

app.post('/api/witch/select-sit-out', (req, res) => {
  const { teamId, memberName, questionId } = req.body;
  db.run(`UPDATE teams SET sat_out_member = ?, sat_out_for_question = ? WHERE id = ?`, [memberName, questionId, teamId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    broadcastUpdate('MEMBER_SAT_OUT', { teamId, memberName, questionId });
    res.json({ success: true, memberName, questionId });
  });
});

// Clear Sit-Out Member
app.post('/api/witch/clear-sit-out', (req, res) => {
  const { teamId } = req.body;
  db.run(`UPDATE teams SET sat_out_member = NULL, sat_out_for_question = NULL WHERE id = ?`, [teamId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// ------------------------------------------------------------------
// HINT SYSTEM ENDPOINTS
// ------------------------------------------------------------------

app.post('/api/hints/use', (req, res) => {
  const { teamId, questionId, isLotusFreeHint } = req.body;

  db.get(`SELECT * FROM teams WHERE id = ?`, [teamId], (err, team) => {
    if (err || !team) return res.status(404).json({ error: 'Team not found' });

    db.get(`SELECT hint FROM questions WHERE id = ?`, [questionId], (err2, q) => {
      if (err2 || !q) return res.status(404).json({ error: 'Question not found' });

      if (isLotusFreeHint) {
        if (!team.lotus_reward_earned || team.lotus_reward_used) {
          return res.status(400).json({ error: "Athena's Scroll free hint not available or already used." });
        }
        db.run(`UPDATE teams SET lotus_reward_used = 1 WHERE id = ?`, [teamId]);
      } else {
        if (team.hints_remaining <= 0) {
          return res.status(400).json({ error: 'No standard hints remaining!' });
        }
        const newHints = team.hints_remaining - 1;
        db.run(`UPDATE teams SET hints_remaining = ? WHERE id = ?`, [newHints, teamId]);
      }

      // Log hint usage
      db.run(`INSERT INTO hint_logs (team_id, question_id, timestamp) VALUES (?, ?, ?)`, [teamId, questionId, Date.now()]);

      broadcastUpdate('HINT_USED', { teamId, questionId });

      res.json({
        success: true,
        hintText: q.hint,
        hintsRemaining: isLotusFreeHint ? team.hints_remaining : (team.hints_remaining - 1)
      });
    });
  });
});

// ------------------------------------------------------------------
// LEADERBOARD ENDPOINT
// ------------------------------------------------------------------

app.get('/api/leaderboard', (req, res) => {
  const query = `
    SELECT 
      t.id, t.name, t.current_island, t.journey_time, t.hints_remaining, 
      t.islands_unlocked, t.is_completed, t.start_time, t.end_time,
      (3 - t.hints_remaining) as hints_used,
      COUNT(s.id) as questions_attempted,
      SUM(CASE WHEN s.is_correct = 1 THEN 1 ELSE 0 END) as correct_answers
    FROM teams t
    LEFT JOIN submissions s ON t.id = s.team_id
    GROUP BY t.id
    ORDER BY 
      t.journey_time ASC, 
      t.is_completed DESC,
      (CASE WHEN t.end_time IS NOT NULL THEN (t.end_time - t.start_time) ELSE 999999999 END) ASC,
      hints_used ASC
  `;

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ------------------------------------------------------------------
// ADMIN CONTROL ENDPOINTS
// ------------------------------------------------------------------

// Get Admin Overview Data
app.get('/api/admin/overview', (req, res) => {
  const teamsQuery = `
    SELECT t.*, 
      (3 - t.hints_remaining) as hints_used,
      COUNT(s.id) as total_submissions
    FROM teams t
    LEFT JOIN submissions s ON t.id = s.team_id
    GROUP BY t.id
  `;

  const subsQuery = `
    SELECT s.*, t.name as team_name 
    FROM submissions s 
    JOIN teams t ON s.team_id = t.id 
    ORDER BY s.timestamp DESC LIMIT 50
  `;

  db.all(teamsQuery, [], (err, teams) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.all(subsQuery, [], (err2, submissions) => {
      if (err2) submissions = [];

      const formattedTeams = teams.map(t => ({
        ...t,
        members: JSON.parse(t.members || '[]')
      }));

      res.json({
        teams: formattedTeams,
        recentSubmissions: submissions
      });
    });
  });
});

// Adjust Team Journey Time Manually
app.post('/api/admin/adjust-time', (req, res) => {
  const { teamId, newTime } = req.body;
  const timeVal = Math.max(0, parseFloat(newTime));
  db.run(`UPDATE teams SET journey_time = ? WHERE id = ?`, [timeVal, teamId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    broadcastUpdate('ADMIN_TIME_ADJUSTED', { teamId, newTime: timeVal });
    res.json({ success: true, newTime: timeVal });
  });
});

// Unlock or Lock Island for a Team
app.post('/api/admin/set-island', (req, res) => {
  const { teamId, islandId } = req.body;
  db.run(`UPDATE teams SET islands_unlocked = ?, current_island = ? WHERE id = ?`, [islandId, islandId, teamId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    broadcastUpdate('ADMIN_ISLAND_SET', { teamId, islandId });
    res.json({ success: true, islandId });
  });
});

// Reset a specific team
app.post('/api/admin/reset-team', (req, res) => {
  const { teamId } = req.body;
  db.serialize(() => {
    db.run(`DELETE FROM submissions WHERE team_id = ?`, [teamId]);
    db.run(`DELETE FROM hint_logs WHERE team_id = ?`, [teamId]);
    db.run(`
      UPDATE teams SET 
        journey_time = 20.0, 
        hints_remaining = 3, 
        islands_unlocked = 1, 
        current_island = 1,
        is_completed = 0,
        start_time = NULL,
        end_time = NULL,
        sat_out_member = NULL,
        sat_out_for_question = NULL,
        lotus_reward_earned = 0, lotus_reward_used = 0,
        cyclop_reward_earned = 0, cyclop_reward_used = 0,
        sirens_reward_earned = 0, sirens_reward_used = 0,
        witch_reward_earned = 0, witch_reward_used = 0, witch_reward_choice = NULL,
        preround_1_attempted = 0, preround_2_attempted = 0, preround_3_attempted = 0, preround_4_attempted = 0
      WHERE id = ?
    `, [teamId]);

    broadcastUpdate('TEAM_RESET', { teamId });
    res.json({ success: true });
  });
});

// Reset a specific Question for a Team
app.post('/api/admin/reset-question', (req, res) => {
  const { teamId, questionId } = req.body;
  db.run(`DELETE FROM submissions WHERE team_id = ? AND question_id = ?`, [teamId, questionId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    broadcastUpdate('QUESTION_RESET', { teamId, questionId });
    res.json({ success: true });
  });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected to real-time socket:', socket.id);
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`=================================================`);
  console.log(` PROJECT ITHACA - Backend Server Running`);
  console.log(` Port: ${PORT}`);
  console.log(` Network Host: 0.0.0.0 (Accessible via Local Network)`);
  console.log(`=================================================`);
});
