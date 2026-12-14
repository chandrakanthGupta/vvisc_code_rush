// Edit event details and demo content here. Dates use Indian Standard Time.
const data = {
  name: "Code Rush",
  organizer: "Campus Coding Club",
  start: "2027-02-20T10:00:00+05:30",
  venue: "CSE Block",
  email: "hello@example.com",
  judge: "https://example.com/judge",
  classroom: { id: "lab-204", name: "Lab 204", open: true, demoCode: "CSE204" },
  coordinators: ["Aanya Rao", "Arjun Das"],
  // Demo answer indexes start at zero. Python line numbers start at one.
  demo: [
    {
      name: "CS Fundamentals",
      points: 50,
      pass: 4,
      description:
        "Test your knowledge of data structures, networks, databases and more.",
      questions: [
        {
          topic: "Data structures",
          prompt:
            "A print server handles jobs in the order they arrive. Which structure fits this behavior?",
          choices: ["Stack", "Queue", "Binary search tree", "Hash set"],
          answer: 1,
          why: "A queue is first in, first out. The oldest waiting job leaves first.",
        },
        {
          topic: "Algorithms",
          prompt:
            "Binary search halves a sorted array on every step. How does its worst-case running time grow?",
          choices: ["O(n²)", "O(n)", "O(1)", "O(log n)"],
          answer: 3,
          why: "After k steps, at most n / 2ᵏ elements remain. Reaching one element takes about log₂ n steps.",
        },
        {
          topic: "Networks",
          prompt: "Which service resolves a domain name to an IP address?",
          choices: ["DNS", "FTP", "SMTP", "DHCP"],
          answer: 0,
          why: "DNS provides address records for host names. DHCP assigns network configuration to devices.",
        },
        {
          topic: "Databases",
          prompt:
            "Which SQL clause filters groups after an aggregate such as COUNT(*) is computed?",
          choices: ["WHERE", "ORDER BY", "HAVING", "LIMIT"],
          answer: 2,
          why: "HAVING tests groups after aggregation. WHERE filters individual rows before grouping.",
        },
        {
          topic: "Operating systems",
          prompt:
            "Two processes each hold a lock and wait forever for the other process to release its lock. What is this called?",
          choices: [
            "Paging",
            "Deadlock",
            "Context switching",
            "Cache eviction",
          ],
          answer: 1,
          why: "Each process needs the other to make progress. The circular wait prevents both from continuing.",
        },
        {
          topic: "Binary numbers",
          prompt:
            "What is the decimal value of the unsigned binary number 101101?",
          choices: ["41", "43", "53", "45"],
          answer: 3,
          why: "The set bits contribute 32 + 8 + 4 + 1, which equals 45.",
        },
      ],
    },
    {
      name: "Python Debugging",
      points: 125,
      description:
        "Find the broken line and choose the repair that passes all valid inputs.",
      questions: [
        {
          topic: "Loop bounds",
          prompt:
            "Sum every element of an integer list, including the last one.",
          code: [
            "def total(nums):",
            "    s = 0",
            "    for i in range(len(nums) - 1):",
            "        s += nums[i]",
            "    return s",
          ],
          test: "total([4, 2, 7])",
          actual: "6",
          expected: "13",
          line: 3,
          choices: [
            "for i in range(1, len(nums)):",
            "for i in range(len(nums)):",
            "for i in range(len(nums) + 1):",
          ],
          answer: 1,
          why: "range excludes the stop value. Stopping at len(nums) visits every valid index, even for a one-item list.",
        },
        {
          topic: "Negative values",
          prompt: "Return the largest number in any nonempty list of integers.",
          code: [
            "def largest(nums):",
            "    best = 0",
            "    for x in nums:",
            "        if x > best:",
            "            best = x",
            "    return best",
          ],
          test: "largest([-8, -3, -5])",
          actual: "0",
          expected: "-3",
          line: 2,
          choices: ["best = -1", "best = len(nums)", "best = nums[0]"],
          answer: 2,
          why: "Starting with a real element guarantees that the result belongs to the list. Any fixed integer can exceed all the inputs.",
        },
        {
          topic: "Shared references",
          prompt:
            "Build an n × n grid of zeros. Set only the first cell to one. Assume n is positive.",
          code: [
            "def grid(n):",
            "    rows = [[0] * n] * n",
            "    rows[0][0] = 1",
            "    return rows",
          ],
          test: "grid(2)",
          actual: "[[1, 0], [1, 0]]",
          expected: "[[1, 0], [0, 0]]",
          line: 2,
          choices: [
            "rows = [[0] * n for _ in range(n)]",
            "rows = [[0] * n] * (n + 1)",
            "rows = ([[0] * n] * n).copy()",
          ],
          answer: 0,
          why: "Multiplication repeats references to one row. A comprehension creates independent lists. A shallow copy still shares the inner lists.",
        },
        {
          topic: "Branch logic",
          prompt: "Count how many integers are divisible by both 3 and 5.",
          code: [
            "def count(nums):",
            "    hits = 0",
            "    for x in nums:",
            "        if x % 3 == 0 or x % 5 == 0:",
            "            hits += 1",
            "    return hits",
          ],
          test: "count([3, 5, 15, 30])",
          actual: "4",
          expected: "2",
          line: 4,
          choices: [
            "if x % 8 == 0:",
            "if x % 3 == 0 and x % 5 == 0:",
            "if x % 3 == x % 5:",
          ],
          answer: 1,
          why: "Both remainders must be zero. Equal remainders alone would accept values such as 1, and or accepts multiples of either divisor.",
        },
      ],
    },
  ],
  speech: "This is the arena where accuracy meets speed!",
  about:
    "Compete individually across two programming rounds. Race through algorithmic puzzles, test your solutions against hidden cases and earn a place in the final. Every point matters. When scores tie, the faster participant wins.",
  rounds: [
    {
      name: "Speed Sprint",
      text: "Solve short problems on arrays and sequences. The top participants advance to Round 2.",
      problems: [
        [
          "Signal Sum",
          "Easy",
          100,
          "Return the sum of the N integers.",
          "N, followed by N space-separated integers.",
          "Print one integer.",
          "4\n2 3 -1 7",
          "11",
          "1 ≤ N ≤ 100000, |aᵢ| ≤ 10000",
        ],
        [
          "Longest Streak",
          "Medium",
          200,
          "Find the length of the longest contiguous strictly increasing run.",
          "N, then N integers.",
          "Print the maximum length.",
          "6\n1 3 2 4 6 1",
          "3",
          "1 ≤ N ≤ 200000, |aᵢ| ≤ 10⁹",
        ],
      ],
    },
    {
      name: "Accuracy Clash",
      text: "Qualified participants take on optimization and graph challenges. Maximize your combined score.",
      problems: [
        [
          "Power Cells",
          "Medium",
          200,
          "Choose cells with maximum total energy. Adjacent cells cannot both be chosen.",
          "N, then N energy values in order.",
          "Print the maximum total energy.",
          "5\n4 1 2 7 5",
          "11",
          "1 ≤ N ≤ 100000, 0 ≤ energy ≤ 10⁶",
        ],
        [
          "Fastest Route",
          "Hard",
          300,
          "Find the cheapest route from node 1 to node N in an undirected graph.",
          "N M, then M lines of u v cost.",
          "Print minimum cost or -1 if unreachable.",
          "3 3\n1 2 5\n2 3 3\n1 3 10",
          "8",
          "2 ≤ N ≤ 100000, 1 ≤ M ≤ 200000, 1 ≤ cost ≤ 10⁹",
        ],
      ],
    },
  ],
  timeline: [
    [0, "Round 1 begins"],
    [60, "Round 1 closes"],
    [90, "Qualifiers announced"],
    [120, "Round 2 begins"],
    [210, "Final submissions close"],
    [240, "Winners announced"],
  ],
  prizes: [25000, 15000, 10000],
  rules: [
    "This is an individual event. Register once and solve each problem independently.",
    "Submit original solutions through the external judge.",
    "Only qualified participants may enter Round 2.",
    "Highest combined score wins. Lower total time breaks ties.",
  ],
  faq: [
    [
      "How do I join the classroom?",
      "Register with your name and choose a participant ID. When the room opens, get the code from your coordinator and sign in with your ID and password.",
    ],
    [
      "Can I work with another participant?",
      "No. Each participant competes independently and submits their own solutions.",
    ],
    [
      "Where do I submit?",
      "Log in, open a round and select Open in Judge for your problem.",
    ],
    [
      "Which languages are allowed?",
      "Any language supported by the event judge.",
    ],
  ],
  news: [
    "Check your participant ID before opening the judge.",
    "Round 2 access depends on Round 1 qualification.",
  ],
  // Individual record: ID, full name, R1, R2, judge minutes, qualified, stage.
  participants: [
    ["CR101", "Riya Kapoor", 300, 500, 95, true, "done"],
    ["CR102", "Sam Roy", 300, 200, 110, true, "done"],
    ["CR103", "Avi Shah", 300, 200, 102, true, "done"],
    ["CR104", "Isha Mehta", 300, 0, 49, true, "final"],
    ["CR105", "Alex Das", 100, 0, 55, false, "out"],
    ["CR106", "Mira Sen", 100, 0, 25, false, "first"],
  ],
  password: "Rush123!",
  demos: ["CR106", "CR104", "CR105", "CR101"],
};
