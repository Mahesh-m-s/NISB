const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'ithaca.db');
const db = new sqlite3.Database(dbPath);

function initDb() {
  db.serialize(() => {
    // Teams Table
    db.run(`
      CREATE TABLE IF NOT EXISTS teams (
        id TEXT PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        passcode TEXT NOT NULL,
        members TEXT NOT NULL, -- JSON array of member names
        current_island INTEGER DEFAULT 1,
        journey_time REAL DEFAULT 20.0,
        hints_remaining INTEGER DEFAULT 3,
        islands_unlocked INTEGER DEFAULT 1,
        is_completed INTEGER DEFAULT 0,
        start_time INTEGER,
        end_time INTEGER,
        sat_out_member TEXT DEFAULT NULL,
        sat_out_for_question TEXT DEFAULT NULL,
        
        -- Rewards
        lotus_reward_earned INTEGER DEFAULT 0,
        lotus_reward_used INTEGER DEFAULT 0,
        cyclop_reward_earned INTEGER DEFAULT 0,
        cyclop_reward_used INTEGER DEFAULT 0,
        sirens_reward_earned INTEGER DEFAULT 0,
        sirens_reward_used INTEGER DEFAULT 0,
        witch_reward_earned INTEGER DEFAULT 0,
        witch_reward_used INTEGER DEFAULT 0,
        witch_reward_choice TEXT DEFAULT NULL,
        
        -- Pre-round attempted status
        preround_1_attempted INTEGER DEFAULT 0,
        preround_2_attempted INTEGER DEFAULT 0,
        preround_3_attempted INTEGER DEFAULT 0,
        preround_4_attempted INTEGER DEFAULT 0
      )
    `);

    // Questions Table
    db.run(`
      CREATE TABLE IF NOT EXISTS questions (
        id TEXT PRIMARY KEY,
        island_id INTEGER NOT NULL,
        is_preround INTEGER DEFAULT 0,
        type TEXT NOT NULL, -- 'mcq' or 'non-mcq'
        sequence_num INTEGER DEFAULT 0,
        question_text TEXT NOT NULL,
        options TEXT, -- JSON array of strings for MCQ
        correct_answer TEXT NOT NULL,
        hidden_wrong_option TEXT DEFAULT NULL, -- For Sirens pre-round
        explanation TEXT,
        hint TEXT
      )
    `);

    // Submissions Table
    db.run(`
      CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_id TEXT NOT NULL,
        question_id TEXT NOT NULL,
        island_id INTEGER NOT NULL,
        user_answer TEXT NOT NULL,
        is_correct INTEGER NOT NULL,
        time_before REAL NOT NULL,
        time_after REAL NOT NULL,
        time_delta REAL NOT NULL,
        timestamp INTEGER NOT NULL,
        FOREIGN KEY(team_id) REFERENCES teams(id)
      )
    `);

    // Used Hints Table
    db.run(`
      CREATE TABLE IF NOT EXISTS hint_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_id TEXT NOT NULL,
        question_id TEXT NOT NULL,
        timestamp INTEGER NOT NULL
      )
    `);

    // Event Config Table
    db.run(`
      CREATE TABLE IF NOT EXISTS event_config (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);

    // Seed Event Config
    db.run(`INSERT OR IGNORE INTO event_config (key, value) VALUES ('is_started', 'true')`);
    db.run(`INSERT OR IGNORE INTO event_config (key, value) VALUES ('is_ended', 'false')`);

    seedSampleData();
  });
}

function seedSampleData() {
  // Check if teams exist
  db.get(`SELECT COUNT(*) as count FROM teams`, (err, row) => {
    if (err) return console.error(err);
    if (row.count === 0) {
      console.log('Seeding initial sample teams...');
      const teams = [
        { id: 'team-athena', name: 'Team Athena', passcode: 'athena123', members: JSON.stringify(['Aditya Sharma (USN 01)', 'Bhavana R (USN 02)', 'Chirag M (USN 03)', 'Deepa K (USN 04)']) },
        { id: 'team-hermes', name: 'Team Hermes', passcode: 'hermes123', members: JSON.stringify(['Eshwar N (USN 05)', 'Farhan Khan (USN 06)', 'Gautami P (USN 07)']) },
        { id: 'team-zeus', name: 'Team Zeus', passcode: 'zeus123', members: JSON.stringify(['Harish V (USN 08)', 'Isha Gupta (USN 09)', 'Jatin S (USN 10)', 'Kavya B (USN 11)']) },
        { id: 'team-apollo', name: 'Team Apollo', passcode: 'apollo123', members: JSON.stringify(['Lokesh K (USN 12)', 'Meena R (USN 13)', 'Nikhil S (USN 14)']) },
        { id: 'team-poseidon', name: 'Team Poseidon', passcode: 'poseidon123', members: JSON.stringify(['Omkar T (USN 15)', 'Pooja V (USN 16)', 'Rahul D (USN 17)', 'Siddharth M (USN 18)']) },
        { id: 'team-artemis', name: 'Team Artemis', passcode: 'artemis123', members: JSON.stringify(['Tanvi S (USN 19)', 'Umesh K (USN 20)', 'Varun G (USN 21)']) },
        { id: 'team-hades', name: 'Team Hades', passcode: 'hades123', members: JSON.stringify(['Waseem A (USN 22)', 'Yashaswini B (USN 23)', 'Zaid M (USN 24)']) },
        { id: 'team-ares', name: 'Team Ares', passcode: 'ares123', members: JSON.stringify(['Abhinav P (USN 25)', 'Bharath K (USN 26)', 'Chetan R (USN 27)']) },
        { id: 'team-hephaestus', name: 'Team Hephaestus', passcode: 'hephaestus123', members: JSON.stringify(['Divya S (USN 28)', 'Ganesh M (USN 29)', 'Hemant K (USN 30)']) },
        { id: 'team-demeter', name: 'Team Demeter', passcode: 'demeter123', members: JSON.stringify(['Indira N (USN 31)', 'Jayant B (USN 32)', 'Kiran V (USN 33)']) }
      ];

      const stmt = db.prepare(`INSERT INTO teams (id, name, passcode, members, current_island, journey_time, hints_remaining, islands_unlocked) VALUES (?, ?, ?, ?, 1, 20.0, 3, 1)`);
      teams.forEach(t => stmt.run(t.id, t.name, t.passcode, t.members));
      stmt.finalize();
    }
  });

  // Check if questions exist
  db.get(`SELECT COUNT(*) as count FROM questions`, (err, row) => {
    if (err) return console.error(err);
    if (row.count === 0) {
      console.log('Seeding initial questions...');
      const questions = [
        // ================= ISLAND 1: LOTUS ISLAND =================
        // Pre-round GK MCQ
        {
          id: 'L1-PRE',
          island_id: 1,
          is_preround: 1,
          type: 'mcq',
          sequence_num: 0,
          question_text: "Athena's Scroll (Pre-round GK): In Greek mythology, who was the Goddess of Wisdom and Strategy that guided Odysseus?",
          options: JSON.stringify(['A. Aphrodite', 'B. Athena', 'C. Hera', 'D. Artemis']),
          correct_answer: 'B',
          explanation: 'Athena is the goddess of wisdom, war, and strategic warfare.',
          hint: 'Think of the deity who wields the Aegis shield and strategic knowledge.'
        },
        // Q1 (MCQ)
        {
          id: 'L1-Q1',
          island_id: 1,
          is_preround: 0,
          type: 'mcq',
          sequence_num: 1,
          question_text: "Lotus Programming Challenge 1: What is the time complexity of searching an element in a balanced Binary Search Tree (BST)?",
          options: JSON.stringify(['A. O(1)', 'B. O(N)', 'C. O(log N)', 'D. O(N^2)']),
          correct_answer: 'C',
          explanation: 'In a balanced BST, every comparison halves the search space, giving O(log N).',
          hint: 'Every step cuts the remaining search space in half.'
        },
        // Q2 (MCQ)
        {
          id: 'L1-Q2',
          island_id: 1,
          is_preround: 0,
          type: 'mcq',
          sequence_num: 2,
          question_text: "Lotus Web Challenge 2: Which HTTP status code represents '200 OK' vs '404 Not Found'? What is the code for 'Unauthorized'?",
          options: JSON.stringify(['A. 401', 'B. 403', 'C. 500', 'D. 302']),
          correct_answer: 'A',
          explanation: 'HTTP 401 response code indicates that the request lacks valid authentication credentials.',
          hint: 'It is the standard HTTP response status code for missing or invalid authentication credentials.'
        },
        // Q3 (Non-MCQ)
        {
          id: 'L1-Q3',
          island_id: 1,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 3,
          question_text: "Lotus Code Puzzle 3: What output will `console.log(typeof NaN)` produce in JavaScript?",
          options: null,
          correct_answer: 'number',
          explanation: 'NaN stands for Not-a-Number, but its data type in JavaScript spec is number.',
          hint: 'Despite its name meaning Not-a-Number, JavaScript classifies its type as numeric.'
        },
        // Q4 (Non-MCQ)
        {
          id: 'L1-Q4',
          island_id: 1,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 4,
          question_text: "Lotus Logic 4: Decode this binary string into a single ASCII character: 01000001",
          options: null,
          correct_answer: 'A',
          explanation: '01000001 in binary is 65 in decimal, which represents capital letter A in ASCII.',
          hint: 'Decimal value is 64 + 1 = 65, which is the start of uppercase English alphabets.'
        },

        // ================= ISLAND 2: CYCLOP'S ISLAND =================
        // Pre-round GK MCQ
        {
          id: 'L2-PRE',
          island_id: 2,
          is_preround: 1,
          type: 'mcq',
          sequence_num: 0,
          question_text: "Cyclops Eye (Pre-round GK): What was the name of the famous one-eyed Cyclops trapped by Odysseus in his cave?",
          options: JSON.stringify(['A. Polyphemus', 'B. Argus', 'C. Cerberus', 'D. Minotaur']),
          correct_answer: 'A',
          explanation: 'Polyphemus is the giant one-eyed son of Poseidon.',
          hint: 'Odysseus famously told this Cyclops that his name was "Nobody".'
        },
        // Q1 (MCQ) - Sequential 1
        {
          id: 'L2-Q1',
          island_id: 2,
          is_preround: 0,
          type: 'mcq',
          sequence_num: 1,
          question_text: "Cyclops Obstacle 1: Which of the following data structures operates on a Last-In, First-Out (LIFO) principle?",
          options: JSON.stringify(['A. Queue', 'B. Stack', 'C. Linked List', 'D. Heap']),
          correct_answer: 'B',
          explanation: 'A Stack processes elements in LIFO order (Push/Pop).',
          hint: 'Think of a stack of cafeteria plates where you add and remove from top.'
        },
        // Q2 (MCQ) - Sequential 2
        {
          id: 'L2-Q2',
          island_id: 2,
          is_preround: 0,
          type: 'mcq',
          sequence_num: 2,
          question_text: "Cyclops Obstacle 2: In Git, which command is used to record changes to the repository with a descriptive message?",
          options: JSON.stringify(['A. git push', 'B. git commit -m', 'C. git add', 'D. git checkout']),
          correct_answer: 'B',
          explanation: '`git commit -m` saves your staged changes with a commit message.',
          hint: 'This command saves your current staging area into local history.'
        },
        // Q3 (Non-MCQ) - Sequential 3
        {
          id: 'L2-Q3',
          island_id: 2,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 3,
          question_text: "Cyclops Obstacle 3: What is the default port number used by HTTP web servers?",
          options: null,
          correct_answer: '80',
          explanation: 'HTTP defaults to TCP port 80 (HTTPS defaults to 443).',
          hint: 'Standard unencrypted web port. (HTTPS is 443).'
        },
        // Q4 (Non-MCQ) - Sequential 4
        {
          id: 'L2-Q4',
          island_id: 2,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 4,
          question_text: "Cyclops Obstacle 4: In Python, what function is used to get the number of elements in a list `arr`?",
          options: null,
          correct_answer: 'len',
          explanation: 'len(arr) returns the length of a sequence or container in Python.',
          hint: 'Short for length.'
        },

        // ================= ISLAND 3: SIRENS ISLAND =================
        // Pre-round GK MCQ (Contains Hidden Wrong Option!)
        {
          id: 'L3-PRE',
          island_id: 3,
          is_preround: 1,
          type: 'mcq',
          sequence_num: 0,
          question_text: "Hermes' Sandals (Pre-round GK): How did Odysseus protect his crew from hearing the enchanting, dangerous song of the Sirens?",
          options: JSON.stringify([
            'A. Covered their ears with beeswax', 
            'B. Tied earmuffs made of fleece',  // Hidden wrong option (+3 years!)
            'C. Played loud drums on the ship', 
            'D. Cast a silence spell'
          ]),
          correct_answer: 'A',
          hidden_wrong_option: 'B',
          explanation: 'Odysseus plugged his mens ears with beeswax so they would not be lured by the Sirens.',
          hint: 'He used natural wax from honeycombs.'
        },
        // Q1 (Non-MCQ)
        {
          id: 'L3-Q1',
          island_id: 3,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 1,
          question_text: "Sirens Cipher 1: If 'ODYSSEUS' is encrypted with a Caesar Cipher shift of +1, what is the resulting string?",
          options: null,
          correct_answer: 'PEZTTFVT',
          explanation: 'O->P, D->E, Y->Z, S->T, S->T, E->F, U->V, S->T.',
          hint: 'Shift each letter forward by 1 place in the English alphabet (O->P, D->E...).'
        },
        // Q2 (Non-MCQ)
        {
          id: 'L3-Q2',
          island_id: 3,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 2,
          question_text: "Sirens Distraction 2: What is the SQL keyword used to retrieve only unique records without duplicates?",
          options: null,
          correct_answer: 'DISTINCT',
          explanation: 'SELECT DISTINCT removes duplicate rows from the query results.',
          hint: 'Begins with D. SELECT _____ column FROM table.'
        },
        // Q3 (Non-MCQ)
        {
          id: 'L3-Q3',
          island_id: 3,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 3,
          question_text: "Sirens Distraction 3: In Linux terminal, what command prints the absolute path of the current working directory?",
          options: null,
          correct_answer: 'pwd',
          explanation: 'pwd stands for Print Working Directory.',
          hint: 'Acronym for Print Working Directory.'
        },

        // ================= ISLAND 4: WITCH'S ISLAND =================
        // Pre-round GK MCQ
        {
          id: 'L4-PRE',
          island_id: 4,
          is_preround: 1,
          type: 'mcq',
          sequence_num: 0,
          question_text: "The Blessing (Pre-round GK): Which famous enchantress and witch lived on the island of Aeaea and turned Odysseus' men into swine?",
          options: JSON.stringify(['A. Medusa', 'B. Circe', 'C. Hecate', 'D. Calypso']),
          correct_answer: 'B',
          explanation: 'Circe was the legendary sorceress of Aeaea who turned sailors into pigs.',
          hint: 'Starts with C. Hermes gave Odysseus the herb Moly to resist her magic.'
        },
        // Q1 (Hardest Non-MCQ / MCQ)
        {
          id: 'L4-Q1',
          island_id: 4,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 1,
          question_text: "Witch Spell 1 (Algorithms): What is the worst-case time complexity of QuickSort? (Write in big O notation, e.g. O(N^2))",
          options: null,
          correct_answer: 'O(N^2)',
          explanation: 'When pivot selection is poor (e.g. sorted array with first element pivot), QuickSort degrades to O(N^2).',
          hint: 'Quadratic complexity when pivot splits array into 0 and N-1 elements.'
        },
        // Q2 (Hardest)
        {
          id: 'L4-Q2',
          island_id: 4,
          is_preround: 0,
          type: 'mcq',
          sequence_num: 2,
          question_text: "Witch Spell 2 (Networking): Which layer of the OSI model is responsible for end-to-end flow control and error recovery (e.g. TCP)?",
          options: JSON.stringify(['A. Network Layer', 'B. Transport Layer', 'C. Data Link Layer', 'D. Session Layer']),
          correct_answer: 'B',
          explanation: 'Layer 4 (Transport Layer) manages end-to-end communication, reliability, and flow control.',
          hint: 'Layer 4 of the 7-layer OSI model.'
        },
        // Q3 (Hardest)
        {
          id: 'L4-Q3',
          island_id: 4,
          is_preround: 0,
          type: 'non-mcq',
          sequence_num: 3,
          question_text: "Witch Spell 3 (Concurrency): In operating systems, what is the term for a situation where two or more processes are blocked forever, waiting for each other to release resources?",
          options: null,
          correct_answer: 'deadlock',
          explanation: 'A deadlock occurs when processes hold resources while waiting for resources held by other processes in a circular chain.',
          hint: 'Starts with D. Mutual exclusion, hold and wait, no preemption, and circular wait lead to this state.'
        }
      ];

      const stmt = db.prepare(`
        INSERT INTO questions (id, island_id, is_preround, type, sequence_num, question_text, options, correct_answer, hidden_wrong_option, explanation, hint)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      questions.forEach(q => stmt.run(
        q.id, q.island_id, q.is_preround, q.type, q.sequence_num, 
        q.question_text, q.options, q.correct_answer, q.hidden_wrong_option || null, 
        q.explanation, q.hint
      ));
      stmt.finalize();
    }
  });
}

module.exports = { db, initDb };
