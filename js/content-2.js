// Second set of lessons, added after the ones in content.js. Same format.
const l = (id, title, cards, questions) => ({ id, title, cards, questions });

export const MORE = {
  ai: {
    middle: [
      l('ai-m3', 'Sorting or guessing a number', [
        'Some models choose a category, such as "spam" or "not spam". That is classification.',
        'Others predict a number, such as tomorrow\'s temperature. That is regression.',
      ], [
        ['m', 'An app looks at a photo and says which bird it is. What kind of task is that?', ['Classification', 'Regression', 'Sorting by size', 'Counting'], 'The answer is one category from a list of birds.'],
        ['m', 'Which of these is a regression task?', ['Predicting the price of a house', 'Deciding whether an email is spam', 'Naming the language of a text', 'Recognising whose face is in a photo'], 'A price is a number on a scale.'],
        ['m', 'A model predicts whether it will rain tomorrow, yes or no. Which kind is it?', ['Classification', 'Regression', 'Neither', 'Both at once'], 'Yes and no are two categories.'],
      ]),
      l('ai-m4', 'How recommendations work', [
        'Video and music apps guess what you will like from what you watched, skipped or replayed, and from people with similar habits.',
        'These systems usually aim to keep you watching. That is not the same as showing you what is true or good for you.',
      ], [
        ['m', 'You replay three cooking videos. What will the app probably do?', ['Show more cooking videos', 'Show fewer cooking videos', 'Show only videos you missed', 'Ask you to pick a new hobby'], 'Replays are a strong sign of interest.'],
        ['m', 'Which of these tells a video app something about your taste, even if you never press "like"?', ['How long you watch', 'The colour of your shirt', 'The size of your desk', 'Your favourite pencil'], 'Watch time is one of the most useful signals.'],
        ['m', 'Your feed shows only one side of an argument. What is a likely reason?', ['It learned to show what you already click on', 'The other side never posts any videos', 'Every person is shown exactly the same feed', 'Apps must check that each video is fair'], 'Feeds are personal, so yours can become narrow.'],
      ]),
      l('ai-m5', 'Asking a chatbot well', [
        'A chatbot only knows what you tell it plus what it learned in training. Clear details give better answers.',
        'Say who it is for, how long it should be, and what you have already tried. Never include passwords or private details.',
      ], [
        ['m', 'Which request will probably get the most useful answer?', ['Explain photosynthesis to a 7th grader in 5 sentences', 'Tell me everything there is to know about plants', 'Photosynthesis, and please make it really good', 'Explain it like last time, but a bit better'], 'It gives the topic, the audience and the length.'],
        ['m', 'Which of these should you never type into a chatbot?', ['Your password', 'A maths question', 'A topic you like', 'A word you do not know'], 'You cannot be sure who may see what you type or how long it is kept.'],
        ['m', 'The first answer is too hard to follow. What is a good next step?', ['Ask for a simpler version with an example', 'Ask the exact same question one more time', 'Copy it out and hope it makes sense later', 'Decide that the topic is too hard for you'], 'Saying what went wrong helps the next answer.'],
      ]),
    ],
    high: [
      l('ai-h3', 'Three ways to learn', [
        'Supervised learning uses labelled examples. Unsupervised learning finds structure in data that has no labels.',
        'Reinforcement learning uses trial and error: an agent takes actions and gets rewards or penalties.',
      ], [
        ['m', 'A program learns a video game by playing it and trying to raise its score. Which type is this?', ['Reinforcement learning', 'Supervised learning', 'Unsupervised learning', 'No learning'], 'The score is the reward.'],
        ['m', 'A shop groups customers by habits, with no groups defined beforehand. Which type is this?', ['Unsupervised learning', 'Supervised learning', 'Reinforcement learning', 'Regression'], 'This is clustering: there are no labels to copy.'],
        ['m', 'X-rays marked "fracture" or "no fracture" by doctors train a model. Which type is this?', ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Clustering'], 'The doctors\' marks are the labels.'],
      ]),
      l('ai-h4', 'Nearest neighbours', [
        'The k-nearest neighbours method classifies a new point by looking at the k closest known points and taking a vote.',
        'A small k reacts to every odd point. A large k smooths things out, but can blur real differences.',
      ], [
        ['m', 'With k = 3, the closest points are cat, dog, cat. What is the prediction?', ['Cat', 'Dog', 'A tie', 'No prediction'], 'Two votes beat one.'],
        ['m', 'Why is k usually odd when there are two classes?', ['To avoid ties', 'To run faster', 'To use less memory', 'Because odd numbers are smaller'], 'An odd number of votes cannot split evenly between two classes.'],
        ['n', 'What is the straight-line distance between (0, 0) and (3, 4)?', 5, '√(3² + 4²) = √25 = 5.'],
      ]),
      l('ai-h5', 'How chatbots read text', [
        'Language models split text into tokens, which are whole words or pieces of words. Each token is turned into a list of numbers.',
        'The model predicts the next token, adds it to the text, and repeats. The context window is the most tokens it can consider at once.',
      ], [
        ['m', 'What does a language model produce at each step?', ['A probability for each possible next token', 'A complete answer, checked for errors', 'A list of web pages that match the text', 'The one sentence it memorised in training'], 'One token is then picked from those probabilities.'],
        ['n', 'A model has a context window of 8,000 tokens. Your text uses 6,500. How many are left?', 1500, '8,000 − 6,500 = 1,500.'],
        ['m', 'A long chat goes past the context window. What can happen?', ['The model loses the earliest messages', 'The model remembers it all but slows down', 'The model starts learning from the chat', 'The window grows to fit the whole chat'], 'Text outside the window is not seen by the model.'],
      ]),
    ],
    college: [
      l('ai-c3', 'Softmax and cross-entropy', [
        'Softmax turns raw scores into probabilities that sum to 1: each output is `exp(z_i)` divided by the sum of all the `exp(z_j)`.',
        'Cross-entropy loss for one example is −log(p), where p is the probability given to the true class. Confident mistakes cost the most.',
      ], [
        ['n', 'Softmax is applied to four equal scores. What is each probability?', 0.25, 'Equal scores share the total of 1.'],
        ['n', 'The true class gets probability 1. What is the cross-entropy loss?', 0, '−log(1) = 0.'],
        ['m', 'You add 10 to every score before softmax. What happens to the probabilities?', ['They stay the same', 'They all rise by the same amount', 'They move closer to being equal', 'The largest one gets larger'], 'The factor e¹⁰ cancels from top and bottom.'],
      ]),
      l('ai-c4', 'Bias, variance and regularisation', [
        'High bias means the model is too simple to fit the pattern. High variance means it changes a lot with the training sample.',
        'L2 regularisation adds λ‖w‖² to the loss, pushing weights towards zero. It accepts a little bias in exchange for less variance.',
      ], [
        ['m', 'Training and validation error are both high and close together. What is the likely problem?', ['High bias', 'High variance', 'Data leakage', 'Too little regularisation'], 'The model cannot fit even the data it has seen.'],
        ['m', 'You increase λ in L2 regularisation. What tends to happen?', ['Variance falls and bias rises', 'Variance rises and bias falls', 'Both rise', 'Training error falls'], 'Smaller weights give a simpler, steadier function.'],
        ['n', 'Weights are (3, −4) and λ = 0.1. What is the L2 penalty λ‖w‖²?', 2.5, '0.1 × (9 + 16) = 2.5.'],
      ]),
      l('ai-c5', 'Attention', [
        'In scaled dot-product attention, each query is compared with every key: softmax(QKᵀ / √d) V. The output is a weighted average of the values.',
        'Every token attends to every other, so the score matrix for n tokens has n² entries. Dividing by √d stops the softmax from saturating.',
      ], [
        ['n', 'Self-attention runs over 50 tokens. How many scores does one head compute?', 2500, '50 × 50 = 2,500.'],
        ['n', 'The key dimension d is 64. By what number are the scores divided?', 8, '√64 = 8.'],
        ['m', 'Why do transformers need positional information?', ['Attention alone ignores token order', 'Attention only works on sorted tokens', 'Tokens would otherwise have no meaning', 'Softmax needs it to sum to 1'], 'Without it, shuffling the input only shuffles the output.'],
      ]),
    ],
  },
  coding: {
    middle: [
      l('code-m3', 'Text in code', [
        'Text in code is called a string and goes in quotes: `"hello"`. `+` joins two strings together.',
        '`"3"` is text and `3` is a number. `len("cat")` counts characters and gives 3.',
      ], [
        ['m', 'What does `"sun" + "set"` give?', ['"sunset"', '"sun set"', '"sun+set"', 'An error'], 'Joining adds no space.'],
        ['m', 'What does `"2" + "3"` give?', ['"23"', '5', '"5"', '6'], 'Both are text, so they are joined.'],
        ['n', 'What is `len("robot")`?', 5, 'r, o, b, o, t.'],
      ]),
      l('code-m4', 'Lists', [
        'A list keeps several values in order: `pets = ["cat", "dog", "fish"]`.',
        'Counting starts at 0, so `pets[0]` is "cat". `pets.append("owl")` adds to the end.',
      ], [
        ['m', 'With `pets = ["cat", "dog", "fish"]`, what is `pets[1]`?', ['"dog"', '"cat"', '"fish"', 'An error'], 'Index 0 is "cat", so index 1 is "dog".'],
        ['n', 'A list has 4 items. What is the index of the last one?', 3, 'The indexes are 0, 1, 2 and 3.'],
        ['n', 'What is `len(a)`?\n`a = [5, 8]\na.append(1)\na.append(9)`', 4, 'Two items plus two more.'],
      ]),
      l('code-m5', 'Finding bugs', [
        'A bug is a mistake in code. A syntax error breaks the language rules, so the code cannot run at all.',
        'A logic error runs but gives the wrong result. Print values along the way to see where things go wrong.',
      ], [
        ['m', 'What is wrong with `print("hi"`?', ['A bracket is missing', 'hi should be a number', 'The quotes are the wrong kind', 'print needs a capital P'], 'Every opening bracket needs a closing one.'],
        ['m', 'Code for the area of a rectangle uses `width + height`. What kind of error is it?', ['Logic error', 'Syntax error', 'Typing error', 'No error'], 'It runs, but the area needs multiplication.'],
        ['m', 'What is a good first step when the output is wrong?', ['Print the values along the way', 'Rewrite the whole program from scratch', 'Change lines until the output looks right', 'Run it again and hope it works'], 'Seeing the values shows you where they stop making sense.'],
      ]),
    ],
    high: [
      l('code-h3', 'Dictionaries', [
        'A dictionary stores values under keys: `ages = {"Mia": 15, "Leo": 16}`. Then `ages["Mia"]` gives 15.',
        'Setting an existing key replaces its value. Reading a missing key raises an error, but `ages.get("Zoe", 0)` gives 0.',
      ], [
        ['n', 'What is `len(d)`?\n`d = {"a": 1, "b": 2}\nd["a"] = 9\nd["c"] = 3`', 3, 'The key "a" was replaced and "c" was added, leaving a, b and c.'],
        ['n', 'With `s = {"x": 4}`, what does `s.get("y", 7)` return?', 7, 'The key "y" is missing, so the default comes back.'],
        ['m', 'Which task suits a dictionary best?', ['Looking up a price by product name', 'Keeping a line of people in order', 'Repeating an action ten times', 'Storing one number for later use'], 'You have a key and want its value.'],
      ]),
      l('code-h4', 'And, or, not', [
        '`and` is true only when both sides are true. `or` is true when at least one side is. `not` flips the value.',
        'Python stops early. In `a and b`, if `a` is false then `b` is never checked.',
      ], [
        ['m', 'With `x = 7`, which one is true?', ['x > 5 and x < 10', 'x > 5 and x > 10', 'x < 5 or x > 10', 'not x > 5'], '7 is above 5 and below 10.'],
        ['m', 'What is `not (True and False)`?', ['True', 'False', 'None', 'An error'], 'The inside is False, and `not` flips it.'],
        ['m', 'Which means the same as `not (a or b)`?', ['not a and not b', 'not a or not b', 'a and b', 'a or not b'], 'This is one of De Morgan\'s laws.'],
      ]),
      l('code-h5', 'While loops', [
        'A `while` loop repeats as long as its condition is true. Something inside must change, or it never ends.',
        '`%` gives a remainder, so `n % 2 == 0` tests whether n is even. `//` divides and drops the remainder.',
      ], [
        ['n', 'How many times does the loop body run?\n`n = 10\nwhile n > 1:\n    n = n // 2`', 3, '10 → 5 → 2 → 1, which is three passes.'],
        ['n', 'What is `17 % 5`?', 2, '17 = 3 × 5 + 2.'],
        ['m', 'What does this do?\n`i = 0\nwhile i < 3:\n    print(i)`', ['Prints 0 forever', 'Prints 0, 1, 2 and stops', 'Prints 0 once and stops', 'Prints 0, 1, 2, 3 and stops'], '`i` never changes, so the condition stays true.'],
      ]),
    ],
    college: [
      l('code-c3', 'Recursion', [
        'A recursive function calls itself on a smaller problem. A base case stops it. Each call uses a frame on the call stack.',
        'Merge sort halves the list, sorts each half recursively, then merges them in O(n) time. That gives O(n log n) overall.',
      ], [
        ['n', 'What does `f(4)` return?\n`def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)`', 10, '4 + 3 + 2 + 1 + 0 = 10.'],
        ['m', 'A recursive function has no reachable base case. What happens in Python?', ['RecursionError', 'It returns None', 'It returns 0', 'It is optimised into a loop'], 'The call stack grows until it reaches the limit.'],
        ['m', 'Computing Fibonacci with plain `f(n-1) + f(n-2)` is slow. What fixes it?', ['Caching results', 'More base cases', 'A larger stack', 'Using floats'], 'Memoisation solves each subproblem once, which makes it O(n).'],
      ]),
      l('code-c4', 'Stacks, queues and graphs', [
        'A stack is last in, first out. A queue is first in, first out. Push and pop are O(1) with a suitable structure.',
        'Breadth-first search uses a queue and finds shortest paths in unweighted graphs. Depth-first search uses a stack or recursion.',
      ], [
        ['n', 'You push 1, 2, 3 onto a stack, then pop twice. What does the second pop return?', 2, 'The pops return 3, then 2.'],
        ['m', 'Which search finds the fewest-edges path in an unweighted graph?', ['Breadth-first search', 'Depth-first search', 'Binary search', 'Linear search'], 'It explores every node at distance d before any at d + 1.'],
        ['m', 'What is the running time of BFS on an adjacency list?', ['O(V + E)', 'O(V × E)', 'O(V²)', 'O(log V)'], 'Each vertex and each edge is handled a constant number of times.'],
      ]),
      l('code-c5', 'Databases and joins', [
        'A relational database stores rows in tables. A primary key identifies a row, and a foreign key points to a row in another table.',
        'An inner join keeps only matching rows. A left join keeps every row from the left table and fills the gaps with NULL.',
      ], [
        ['n', 'Of 5 customers, 3 have exactly one order each and 2 have none. How many rows does customers LEFT JOIN orders give?', 5, 'Three matched rows plus two with NULL.'],
        ['n', 'Same data. How many rows does the INNER JOIN give?', 3, 'Customers without orders are dropped.'],
        ['m', 'What is the safest way to put user input in an SQL query?', ['Parameterised queries', 'Joining strings and checking for quotes', 'Hiding the input box', 'Limiting the input to 50 characters'], 'The database then treats the input as data, which prevents SQL injection.'],
      ]),
    ],
  },
  science: {
    middle: [
      l('sci-m3', 'Day, night and seasons', [
        'Earth spins once a day, which gives us day and night. It travels around the Sun once a year.',
        'Seasons happen because Earth is tilted. In your summer, your half of Earth leans towards the Sun and gets more direct light.',
      ], [
        ['m', 'What causes day and night?', ['Earth spinning', 'Earth orbiting the Sun', 'The Moon blocking light', 'Clouds'], 'As Earth turns, your side faces towards the Sun and then away.'],
        ['m', 'What causes the seasons?', ['The tilt of Earth', 'Earth moving closer to the Sun', 'The Sun getting hotter', 'The Moon\'s orbit'], 'Earth is actually closest to the Sun in early January.'],
        ['m', 'It is summer in Canada. What season is it in Australia?', ['Winter', 'Summer', 'Spring', 'Autumn'], 'The two halves of Earth lean opposite ways.'],
      ]),
      l('sci-m4', 'The rock cycle', [
        'Igneous rock forms when melted rock cools. Sedimentary rock forms from layers of sand, mud or shells pressed together.',
        'Heat and pressure can turn either one into metamorphic rock, such as limestone into marble.',
      ], [
        ['m', 'Lava cools and hardens. What type of rock forms?', ['Igneous', 'Sedimentary', 'Metamorphic', 'Fossil'], 'Basalt is a common example.'],
        ['m', 'In which type of rock are fossils most often found?', ['Sedimentary', 'Igneous', 'Metamorphic', 'All equally'], 'Layers of mud can bury remains gently. Melting destroys them.'],
        ['m', 'Limestone becomes marble. What caused it?', ['Heat and pressure', 'Cooling lava', 'Wind and heavy rain', 'Layers of mud'], 'That makes marble a metamorphic rock.'],
      ]),
      l('sci-m5', 'Density', [
        'Density tells you how much mass is packed into a space: density = mass ÷ volume.',
        'Water has a density of about 1 g/cm³. Solid objects with a lower density float in it, and denser ones sink.',
      ], [
        ['n', 'A block has a mass of 40 g and a volume of 20 cm³. What is its density in g/cm³?', 2, '40 ÷ 20 = 2.'],
        ['m', 'Will that block, at 2 g/cm³, float in water?', ['No, it sinks', 'Yes, it floats', 'Only if it is painted', 'Only in cold water'], 'It is denser than water.'],
        ['m', 'Why does ice float?', ['It is less dense than liquid water', 'It is colder than the water around it', 'It is harder than liquid water is', 'It contains no water, only trapped air'], 'Water expands when it freezes.'],
      ]),
    ],
    high: [
      l('sci-h3', 'The periodic table', [
        'Elements in a column, or group, have the same number of outer electrons, so they react in similar ways.',
        'Across a row, atoms get smaller because the nucleus pulls harder. Down a group they get larger as shells are added.',
      ], [
        ['m', 'Which element behaves most like sodium (Na)?', ['Potassium', 'Neon', 'Chlorine', 'Iron'], 'Both are in group 1, with one outer electron.'],
        ['m', 'Why do noble gases rarely react?', ['Their outer shells are full', 'They have no electrons at all', 'Their nuclei have no charge', 'They have one outer electron'], 'A full outer shell is stable.'],
        ['m', 'Which atom is largest?', ['Potassium', 'Sodium', 'Lithium', 'Hydrogen'], 'All are in group 1, and potassium is the furthest down.'],
      ]),
      l('sci-h4', 'Ionic and covalent bonds', [
        'In an ionic bond, electrons move from a metal to a nonmetal, and the opposite charges attract. In a covalent bond, atoms share electrons.',
        'Ionic compounds have a neutral formula. Mg²⁺ and Cl⁻ combine as MgCl₂, so the charges cancel.',
      ], [
        ['m', 'Which compound is held together by ionic bonds?', ['NaCl', 'H₂O', 'CO₂', 'CH₄'], 'It is a metal with a nonmetal.'],
        ['n', 'Al³⁺ combines with Cl⁻. How many chloride ions are there per aluminium ion?', 3, 'Three −1 charges cancel one +3.'],
        ['m', 'What is the formula for calcium (Ca²⁺) and oxide (O²⁻)?', ['CaO', 'Ca₂O', 'CaO₂', 'Ca₂O₂'], 'The charges cancel one to one.'],
      ]),
      l('sci-h5', 'Reaction rates', [
        'Particles must collide with enough energy to react. The minimum needed is the activation energy.',
        'Higher temperature, higher concentration and more surface area speed up reactions. A catalyst lowers the activation energy and is not used up.',
      ], [
        ['m', 'Which dissolves and reacts fastest in the same acid?', ['Powdered chalk', 'One large lump of chalk', 'Two half lumps', 'All the same'], 'Powder has far more surface exposed.'],
        ['m', 'What does a catalyst do?', ['Lowers the activation energy', 'Raises the temperature of the mixture', 'Increases the total amount of product', 'Gets used up in place of a reactant'], 'The reaction gets there faster by an easier route.'],
        ['n', 'A reaction makes 60 cm³ of gas in 20 s. What is the average rate in cm³/s?', 3, '60 ÷ 20 = 3.'],
      ]),
    ],
    college: [
      l('sci-c3', 'Chemical equilibrium', [
        'At equilibrium, forward and reverse rates are equal. For aA ⇌ bB, K = [B]ᵇ / [A]ᵃ. Only temperature changes K.',
        'Le Chatelier\'s principle: disturb a system at equilibrium and it shifts to partly undo the change.',
      ], [
        ['n', 'For A ⇌ 2B, [A] = 2 and [B] = 4 at equilibrium. What is K?', 8, '4² / 2 = 8.'],
        ['m', 'N₂ + 3 H₂ ⇌ 2 NH₃, all gases. The volume is reduced. Which way does it shift?', ['Towards NH₃', 'Towards N₂ and H₂', 'It does not shift', 'It stops'], 'The product side has fewer gas molecules: 2 against 4.'],
        ['m', 'You add a catalyst to a system at equilibrium. What happens to K?', ['Nothing', 'It rises', 'It falls', 'It becomes 1'], 'Both directions speed up equally.'],
      ]),
      l('sci-c4', 'Thermodynamics', [
        'ΔG = ΔH − TΔS. At constant temperature and pressure, a process is spontaneous when ΔG is negative.',
        'Spontaneous does not mean fast. Diamond turning into graphite has a negative ΔG at room conditions, yet it is immeasurably slow.',
      ], [
        ['n', 'ΔH = −50 kJ, T = 300 K, ΔS = −0.1 kJ/K. What is ΔG in kJ?', -20, '−50 − 300 × (−0.1) = −50 + 30 = −20.'],
        ['m', 'ΔH is positive and ΔS is positive. When is the process spontaneous?', ['At high temperature', 'At low temperature only', 'At every temperature', 'At no temperature'], 'The −TΔS term has to outweigh ΔH.'],
        ['n', 'ΔH = 60 kJ and ΔS = 0.2 kJ/K. Above what temperature in K is it spontaneous?', 300, 'T = ΔH / ΔS = 60 / 0.2.'],
      ]),
      l('sci-c5', 'Rate laws', [
        'A rate law has the form rate = k[A]ᵐ[B]ⁿ. The orders m and n come from experiments, not from the overall balanced equation.',
        'A first-order reaction has a constant half-life, t½ = ln 2 / k, whatever the starting concentration.',
      ], [
        ['n', 'Doubling [A] makes the rate 4 times larger. What is the order in A?', 2, '2² = 4.'],
        ['n', 'A first-order reaction has a half-life of 10 min. What percent remains after 30 min?', 12.5, 'Three half-lives: 100 → 50 → 25 → 12.5.'],
        ['m', 'Rate = k[A][B]². Both concentrations double. By what factor does the rate grow?', ['8', '4', '6', '16'], '2 × 2² = 8.'],
      ]),
    ],
  },
  bio: {
    middle: [
      l('bio-m3', 'Photosynthesis', [
        'Plants use light energy to turn carbon dioxide and water into sugar. Oxygen is released.',
        'Chlorophyll, the green substance in leaves, absorbs the light. Plants also need to use that sugar for energy, day and night.',
      ], [
        ['m', 'Which gas do plants take in for photosynthesis?', ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'], 'It enters through tiny holes in the leaves.'],
        ['m', 'Where does most of the mass of a grown tree come from?', ['Carbon dioxide and water', 'Minerals taken up from the soil', 'Sunlight stored in the wood', 'Nitrogen in the air'], 'Soil supplies only a small amount of minerals.'],
        ['m', 'Why do most leaves look green?', ['Chlorophyll reflects green light', 'Chlorophyll absorbs only green light', 'Water is green', 'Oxygen is green'], 'You see the light that is not absorbed.'],
      ]),
      l('bio-m4', 'Heart and blood', [
        'Your heart is a pump with four chambers. The right side sends blood to the lungs, and the left side sends it to the rest of the body.',
        'Arteries carry blood away from the heart and veins bring it back. Red blood cells carry oxygen.',
      ], [
        ['m', 'Which vessels carry blood away from the heart?', ['Arteries', 'Veins', 'Nerves', 'Bronchi'], 'Think A for arteries and away.'],
        ['m', 'Where does blood pick up oxygen?', ['Lungs', 'Stomach', 'Liver', 'Brain'], 'Oxygen passes from tiny air sacs into the blood.'],
        ['n', 'You count 18 heartbeats in 15 seconds. How many is that per minute?', 72, '18 × 4 = 72.'],
      ]),
      l('bio-m5', 'Adaptation', [
        'Living things in a group are not all the same. Those with helpful traits are more likely to survive and have young.',
        'If the trait is inherited, it becomes more common over generations. This is natural selection. Single animals do not evolve during their lives.',
      ], [
        ['m', 'Dark mice on dark rock are eaten less often than pale mice. What happens over many generations?', ['Dark fur becomes more common', 'Pale fur becomes more common', 'Each mouse changes colour', 'Nothing changes'], 'More dark mice survive to have young.'],
        ['m', 'Which of these can be passed on to children through genes?', ['Natural eye colour', 'A scar from a fall', 'Strong muscles from training', 'Knowing how to speak French'], 'Changes to the body during life are not written into genes.'],
        ['m', 'How does thick blubber help a seal?', ['It keeps the seal warm', 'It helps it see', 'It makes it lighter on land', 'It helps it breathe'], 'It holds in heat in cold water.'],
      ]),
    ],
    high: [
      l('bio-h3', 'Cell division', [
        'Mitosis makes two cells with the same chromosomes as the original. Bodies use it for growth and repair.',
        'Meiosis makes four cells with half the chromosomes, used as eggs or sperm. Human body cells have 46 chromosomes.',
      ], [
        ['n', 'How many chromosomes are in a normal human sperm cell?', 23, 'Half of 46.'],
        ['n', 'One cell goes through 5 rounds of mitosis, and so do all its descendants. How many cells are there?', 32, '2⁵ = 32.'],
        ['m', 'Which process makes the genetically varied cells?', ['Meiosis', 'Mitosis', 'Both equally', 'Neither'], 'Chromosomes swap pieces and are sorted at random.'],
      ]),
      l('bio-h4', 'Cellular respiration', [
        'Cells release energy from glucose to make ATP: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O. Most of the ATP is made in mitochondria.',
        'Without enough oxygen, human muscle cells make lactate. It is fast but gives far less ATP.',
      ], [
        ['m', 'What molecule do cells use directly as an energy supply?', ['ATP', 'DNA', 'Oxygen', 'Lactate'], 'Breaking ATP into ADP releases usable energy.'],
        ['n', 'How many molecules of O₂ are used per glucose?', 6, 'See the balanced equation.'],
        ['m', 'Do plant cells carry out respiration?', ['Yes, all the time', 'No, they only do photosynthesis', 'Only at night, when it is dark', 'Only in the roots, under the soil'], 'They need ATP too, and photosynthesis stops in the dark.'],
      ]),
      l('bio-h5', 'The immune system', [
        'White blood cells respond to antigens, which are molecules on the surface of invaders. Antibodies are proteins that bind to one specific antigen.',
        'Memory cells remain after an infection or vaccine, so the next response is faster and stronger.',
      ], [
        ['m', 'How does a vaccine protect you?', ['It trains memory cells without causing the full disease', 'It gives you a medicine that kills germs for the rest of your life', 'It adds a layer to your skin that germs cannot cross', 'It replaces your white blood cells with stronger ones'], 'It shows the immune system an antigen safely.'],
        ['m', 'Why do antibiotics not cure a cold?', ['Colds are caused by viruses', 'Colds are caused by fungi', 'Cold bacteria are all resistant', 'Antibiotics work only on skin infections'], 'Antibiotics target parts of bacteria that viruses lack.'],
        ['m', 'Why can flu infect you again next year?', ['Its antigens change', 'Memory cells never form', 'It is a bacterium', 'Antibodies attack you'], 'Older antibodies may no longer fit the new version.'],
      ]),
    ],
    college: [
      l('bio-c3', 'Membrane transport', [
        'Small nonpolar molecules cross a lipid bilayer directly. Ions and large polar molecules need transport proteins.',
        'The Na⁺/K⁺ pump uses one ATP to move 3 Na⁺ out and 2 K⁺ in, both against their gradients.',
      ], [
        ['n', 'What net charge, in units of e, leaves the cell per cycle of the Na⁺/K⁺ pump?', 1, '3 positive charges go out and 2 come in.'],
        ['m', 'Which crosses a pure lipid bilayer most easily?', ['O₂', 'Na⁺', 'Glucose', 'Cl⁻'], 'It is small and nonpolar.'],
        ['m', 'A red blood cell is placed in pure water. What happens?', ['It swells and may burst', 'It shrinks as water leaves', 'Nothing, as water cannot cross', 'It pumps the water back out'], 'Water moves by osmosis towards the higher solute concentration inside.'],
      ]),
      l('bio-c4', 'Gene regulation: the lac operon', [
        'In E. coli, the lac operon encodes proteins for using lactose. Without lactose, a repressor sits on the operator and blocks transcription.',
        'Allolactose, made from lactose, releases the repressor. Low glucose raises cAMP, and CAP–cAMP then boosts transcription.',
      ], [
        ['m', 'When is the lac operon transcribed most strongly?', ['Lactose present, glucose absent', 'Both present', 'Both absent', 'Glucose present, lactose absent'], 'The repressor is off and CAP is active.'],
        ['m', 'A mutant repressor cannot bind the operator. What is the result?', ['Transcription even without lactose', 'No transcription, even with lactose', 'Transcription only when lactose is present', 'Transcription only when glucose is high'], 'Nothing blocks the polymerase, so expression is constitutive.'],
        ['m', 'A mutant repressor cannot bind allolactose, but still binds DNA. What is the result?', ['The operon stays off even with lactose', 'The operon stays on even without lactose', 'The operon responds to lactose as normal', 'The operon turns on only without glucose'], 'The repressor can never be released.'],
      ]),
      l('bio-c5', 'Action potentials', [
        'A resting neuron sits near −70 mV. At threshold, voltage-gated Na⁺ channels open, Na⁺ rushes in, and the membrane depolarises.',
        'Na⁺ channels then inactivate and K⁺ leaves, which repolarises the cell. Signals are all-or-none: strength is coded by firing rate.',
      ], [
        ['m', 'What causes the rising phase of an action potential?', ['Na⁺ entering', 'K⁺ leaving', 'Cl⁻ entering', 'The Na⁺/K⁺ pump'], 'Opening Na⁺ channels lets sodium flow down its gradient.'],
        ['m', 'A stimulus gets stronger, well above threshold. What changes?', ['Firing rate', 'Height of each spike', 'Direction of travel', 'Resting potential'], 'Each spike stays about the same size.'],
        ['n', 'A signal travels 1.2 m along an axon at 60 m/s. How many milliseconds does it take?', 20, '1.2 / 60 = 0.02 s = 20 ms.'],
      ]),
    ],
  },
  physics: {
    middle: [
      l('phy-m3', 'Electric circuits', [
        'Current is the flow of charge and needs a complete loop. A battery pushes it around, and a gap stops it.',
        'In a series circuit there is one path. In a parallel circuit there are several, so one bulb can go out while the others stay lit.',
      ], [
        ['m', 'One bulb in a series circuit burns out. What happens to the others?', ['They go out', 'They stay the same', 'They get brighter', 'They flash'], 'The only path is broken.'],
        ['m', 'Why are the lights in a house wired in parallel?', ['Each can be switched separately', 'The current has only one path to follow', 'The lights then use no energy at all', 'It makes every light share one switch'], 'Each light has its own path.'],
        ['m', 'Which material would complete a circuit?', ['Copper wire', 'Plastic ruler', 'Rubber band', 'Dry wood'], 'Metals conduct electricity well.'],
      ]),
      l('phy-m4', 'Light and sound', [
        'Sound is a vibration that travels through a material. It cannot travel through empty space. Light can.',
        'Light is much faster: about 300,000 km/s, against about 340 m/s for sound in air. That is why you see lightning before you hear thunder.',
      ], [
        ['m', 'Why is there no sound in space?', ['There is almost nothing to vibrate', 'Space is too cold for sound to move', 'Sound moves too slowly to cross space', 'Light from the stars drowns it out'], 'Sound needs a material to travel through.'],
        ['n', 'Sound travels at 340 m/s. How many metres away is lightning if thunder arrives 3 s later?', 1020, '340 × 3 = 1,020, or about 1 km.'],
        ['m', 'A guitar string vibrates faster. What happens to the note?', ['It gets higher', 'It gets lower', 'It gets quieter', 'Nothing'], 'Faster vibration means a higher pitch.'],
      ]),
      l('phy-m5', 'Levers', [
        'A lever turns around a pivot. Pushing further from the pivot gives more turning effect for the same force.',
        'It balances when force × distance is equal on both sides. You trade distance for force and never get energy for free.',
      ], [
        ['n', 'A 300 N child sits 2 m from the pivot of a seesaw. How far, in m, must a 600 N adult sit to balance?', 1, '300 × 2 = 600 × 1.'],
        ['m', 'Where is it easiest to push a door open?', ['Far from the hinges', 'Next to the hinges', 'In the middle', 'It makes no difference'], 'More distance from the pivot means more turning effect.'],
        ['m', 'Which of these is a lever?', ['A bottle opener', 'A drinking glass', 'A window pane', 'A rubber ball'], 'It turns around its contact point with the cap.'],
      ]),
    ],
    high: [
      l('phy-h3', 'Falling and throwing', [
        'With constant acceleration, v = v₀ + at and d = v₀t + ½at². Near Earth, falling objects accelerate at about 10 m/s².',
        'Horizontal and vertical motion are independent. Without air resistance, a ball thrown sideways lands at the same time as one dropped from the same height.',
      ], [
        ['n', 'A stone is dropped. Using g = 10 m/s², how fast is it moving after 3 s, in m/s?', 30, '10 × 3 = 30.'],
        ['n', 'Using g = 10 m/s², how far, in m, does it fall in the first 2 s?', 20, '½ × 10 × 2² = 20.'],
        ['m', 'What is the vertical velocity of a ball at the top of its flight?', ['Zero', 'Its launch speed', '10 m/s', 'Its largest value'], 'It is changing from upward to downward.'],
      ]),
      l('phy-h4', "Ohm's law", [
        'Voltage, current and resistance are linked by V = IR. Power is P = IV, measured in watts.',
        'Resistors in series add up. In parallel, the total resistance is lower than the smallest single resistor.',
      ], [
        ['n', 'A 12 V battery is connected to a 4 Ω resistor. What is the current in A?', 3, '12 / 4 = 3.'],
        ['n', 'Two 6 Ω resistors are in parallel. What is the total resistance in Ω?', 3, 'Two equal resistors in parallel give half of one.'],
        ['n', 'A device draws 2 A at 120 V. What is its power in W?', 240, '2 × 120 = 240.'],
      ]),
      l('phy-h5', 'Momentum', [
        'Momentum is p = mv. With no outside net force, the total momentum of a system stays constant.',
        'Force × time equals the change in momentum. An airbag makes the stop take longer, so the force is smaller.',
      ], [
        ['n', 'What is the momentum, in kg·m/s, of a 3 kg object moving at 4 m/s?', 12, '3 × 4 = 12.'],
        ['n', 'A 2 kg cart at 6 m/s hits a 4 kg cart at rest and they stick. What is their speed in m/s?', 2, '12 / (2 + 4) = 2.'],
        ['m', 'Why bend your knees when you land?', ['It lengthens the stopping time', 'It lowers your momentum before you land', 'It makes gravity pull on you less', 'It shortens the time you take to stop'], 'More time for the same momentum change means less force.'],
      ]),
    ],
    college: [
      l('phy-c3', 'Rotation', [
        'Torque is τ = rF sin θ, and τ = Iα replaces F = ma. The moment of inertia I depends on how mass is spread around the axis.',
        'Without external torque, angular momentum L = Iω is conserved. A skater pulling in their arms lowers I, so ω rises.',
      ], [
        ['n', 'A 10 N force acts at right angles, 0.5 m from the axis. What is the torque in N·m?', 5, '0.5 × 10 = 5.'],
        ['n', 'A skater at 2 rad/s cuts their moment of inertia to one quarter. What is the new ω in rad/s?', 8, 'Iω is constant, so ω rises by a factor of 4.'],
        ['m', 'A solid disc and a hoop of equal mass and radius roll down a ramp. Which arrives first?', ['The solid disc', 'The hoop', 'They tie', 'It depends on the mass'], 'The hoop has a larger I, so more of its energy goes into spinning.'],
      ]),
      l('phy-c4', 'Heat engines', [
        'The first law is ΔU = Q − W, where W is work done by the gas. For an ideal gas, U depends only on temperature.',
        'No engine between two temperatures beats the Carnot efficiency, 1 − Tc/Th, with temperatures in kelvin.',
      ], [
        ['n', 'What is the maximum efficiency, in percent, between 600 K and 300 K?', 50, '1 − 300/600 = 0.5.'],
        ['n', 'A gas absorbs 500 J of heat and does 200 J of work. What is ΔU in J?', 300, '500 − 200 = 300.'],
        ['m', 'An ideal gas expands isothermally. What is ΔU?', ['Zero', 'Equal to Q', 'Equal to −W', 'Always negative'], 'Constant temperature means constant internal energy, so Q = W.'],
      ]),
      l('phy-c5', 'Quantum basics', [
        'A photon has energy E = hf. In the photoelectric effect, electrons leave a metal only if hf is greater than the work function φ.',
        'The maximum kinetic energy is hf − φ. Brighter light of the same frequency frees more electrons, but no faster ones.',
      ], [
        ['n', 'Photons of 5 eV hit a metal with φ = 2 eV. What is the maximum kinetic energy in eV?', 3, '5 − 2 = 3.'],
        ['m', 'Light is below the threshold frequency. You make it much brighter. What happens in the simple model?', ['Still no electrons', 'Many electrons', 'Slow electrons', 'A few fast electrons'], 'Each photon still has too little energy.'],
        ['n', 'An electron\'s momentum doubles. By what factor does its de Broglie wavelength shrink?', 2, 'λ = h / p.'],
      ]),
    ],
  },
  stats: {
    middle: [
      l('stat-m3', 'Reading graphs', [
        'Bar charts compare categories. Line graphs show change over time. Always read the axis labels and the scale first.',
        'A scale that does not start at 0 can make a small difference between bars look huge.',
      ], [
        ['m', 'Which graph best shows a plant\'s height each week?', ['Line graph', 'Pie chart', 'A single bar', 'A word list'], 'Time runs along the bottom and the line shows growth.'],
        ['m', 'Bars show 98 and 100, and the scale starts at 97. What is misleading?', ['The second bar looks 3 times as tall', 'The two values should be added together', 'The bars are drawn in the wrong order', 'Nothing, the bars show the true ratio'], 'The drawn heights are 1 and 3, although the values are nearly equal.'],
        ['n', 'A pie chart shows 25% of 80 students walk to school. How many walk?', 20, 'A quarter of 80 is 20.'],
      ]),
      l('stat-m4', 'Samples', [
        'You cannot ask everyone, so you ask a sample. A good sample looks like the whole group.',
        'Picking at random helps make it fair. Asking only your friends does not.',
      ], [
        ['m', 'You want the favourite sport of a whole school. Whom should you ask?', ['Students picked at random', 'Everyone on the football team', 'All the friends in your class', 'Whoever stays after school'], 'Everyone then has an equal chance of being included.'],
        ['m', 'A survey about screen time is only posted online. What is the problem?', ['It misses people who are rarely online', 'It reaches people who are online too little', 'Online answers can never be counted properly', 'There is no problem if many people reply'], 'Those people are exactly the ones who differ.'],
        ['n', 'In a random sample of 50 students, 10 cycle. About how many of 600 students cycle?', 120, '10/50 is 20%, and 20% of 600 is 120.'],
      ]),
      l('stat-m5', 'Counting outcomes', [
        'To count combinations of choices, multiply. 3 shirts and 4 pairs of trousers make 12 outfits.',
        'For two independent events, multiply the probabilities. Two heads in a row has probability ½ × ½ = ¼.',
      ], [
        ['n', 'A menu has 5 mains and 3 desserts. How many different meals of one each can you order?', 15, '5 × 3 = 15.'],
        ['n', 'You flip 3 coins. How many different results are possible, counting order?', 8, '2 × 2 × 2 = 8.'],
        ['m', 'What is the probability of rolling two sixes with two dice?', ['1/36', '1/6', '1/12', '2/6'], '1/6 × 1/6 = 1/36.'],
      ]),
    ],
    high: [
      l('stat-h3', 'Conditional probability', [
        'P(A given B) looks only at the cases where B happened: P(A and B) / P(B).',
        'Order matters. The chance that a dog owner has a lead is not the chance that someone with a lead has a dog.',
      ], [
        ['n', 'Of 40 students, 20 play music, and 5 of those also play chess. What percent of the musicians play chess?', 25, '5 out of 20 is 25%.'],
        ['m', 'You draw two cards without putting the first back. The first is an ace. What is the chance the second is an ace?', ['3/51', '4/52', '4/51', '3/52'], 'Three aces are left among 51 cards.'],
        ['m', 'A and B are independent, with P(A) = 0.3. What is P(A given B)?', ['0.3', '0.7', '0', 'It cannot be known'], 'Knowing B tells you nothing about A.'],
      ]),
      l('stat-h4', 'Lines of best fit', [
        'A line of best fit, y = a + bx, predicts y from x. The slope b is the predicted change in y when x rises by 1.',
        'A residual is actual − predicted. Predicting far outside your data, called extrapolation, is risky.',
      ], [
        ['n', 'Score = 50 + 4 × hours studied. What score is predicted for 6 hours?', 74, '50 + 24 = 74.'],
        ['n', 'That student actually scored 70. What is the residual?', -4, '70 − 74 = −4.'],
        ['m', 'The data covered 0 to 10 hours. Why distrust the prediction for 40 hours?', ['It is far outside the data', 'The slope is not a whole number', 'A line can only predict values of x once', 'The residuals must add up to 40'], 'It predicts a score of 210, which makes no sense for a test out of 100.'],
      ]),
      l('stat-h5', 'Expected value', [
        'Expected value is the long-run average: multiply each outcome by its probability and add them up.',
        'A game can have a big prize and still lose you money on average.',
      ], [
        ['n', 'What is the expected value of one roll of a fair six-sided die?', 3.5, '(1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5.'],
        ['n', 'A ticket has a 1% chance to win $100 and otherwise pays nothing. What is its average payout in dollars?', 1, '0.01 × 100 = 1.'],
        ['m', 'That ticket costs $2. What happens on average?', ['You lose $1 per ticket', 'You gain $1 per ticket', 'You break even', 'You win $98'], 'You pay 2 and get back 1 on average.'],
      ]),
    ],
    college: [
      l('stat-c3', 'Sampling distributions', [
        'The standard error of a mean is σ/√n. Four times the sample halves the error.',
        'By the central limit theorem, sample means become approximately normal as n grows, for any population with finite variance.',
      ], [
        ['n', 'σ = 20 and n = 100. What is the standard error of the mean?', 2, '20 / 10 = 2.'],
        ['n', 'To cut the standard error to one third, by what factor must n grow?', 9, 'The error falls with √n, so 3² = 9.'],
        ['m', 'What does the central limit theorem say becomes normal?', ['The distribution of the sample mean', 'The population, once n is large enough', 'Each single observation in the sample', 'The histogram of the raw data'], 'The raw data keep whatever shape they had.'],
      ]),
      l('stat-c4', 'Confidence intervals', [
        'A 95% interval for a mean is roughly x̄ ± 1.96 × SE. The method captures the true value in about 95% of repeated samples.',
        'Higher confidence means a wider interval. A larger sample means a narrower one.',
      ], [
        ['n', 'x̄ = 50 and SE = 2. Using a multiplier of 2, what is the upper limit of the interval?', 54, '50 + 2 × 2 = 54.'],
        ['m', 'What does "95% confidence" describe?', ['How often the method captures the true value', 'The share of the data that lies inside the interval', 'The chance that the sample mean is correct', 'The chance that the next value lies inside it'], 'It is a property of the procedure over many samples.'],
        ['m', 'A 95% interval for a difference in means is (−1, 4). What about a two-sided test at α = 0.05?', ['Not significant', 'Significant', 'It proves there is no difference', 'It cannot be said'], 'Zero lies inside the interval, so it remains plausible.'],
      ]),
      l('stat-c5', 'Common distributions', [
        'Binomial(n, p) counts successes in n independent trials. Its mean is np and its variance is np(1 − p).',
        'Poisson(λ) counts events that occur independently at a steady rate. Its mean and variance are both λ.',
      ], [
        ['n', 'For X ~ Binomial(100, 0.2), what is the mean?', 20, '100 × 0.2 = 20.'],
        ['n', 'For the same X, what is the standard deviation?', 4, '√(100 × 0.2 × 0.8) = √16 = 4.'],
        ['m', 'Calls arrive independently at about 6 per hour. Which model fits the number in one hour?', ['Poisson(6)', 'Binomial(6, 0.5)', 'Normal(0, 1)', 'Uniform(0, 6)'], 'It counts events at a steady average rate.'],
      ]),
    ],
  },
};
