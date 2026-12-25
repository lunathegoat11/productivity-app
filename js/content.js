// Lesson content. Each lesson: id, title, teaching cards, questions.
// Question formats:
//   ['m', prompt, [correct, wrong, ...], why]   multiple choice (shuffled on screen)
//   ['n', prompt, number, why]                  type a number
// Backticks mark code. Keep ids stable: saved progress refers to them.

import { MORE } from './content-2.js';

export const TIERS = ['middle', 'high', 'college'];
export const TIER_NAMES = { middle: 'Grades 6–8', high: 'Grades 9–12', college: 'College' };

const l = (id, title, cards, questions) => ({ id, title, cards, questions });

export const SUBJECTS = [
  {
    id: 'ai', name: 'AI', icon: '◉',
    tiers: {
      middle: [
        l('ai-m1', 'Learning from examples', [
          'Most programs follow rules a person typed in. Machine learning flips that: you show the computer many examples, and it works out the pattern.',
          'To teach a model to spot cats, you give it photos labelled "cat" or "not cat". Those photos are the training data.',
        ], [
          ['m', 'What does a machine learning model learn from?', ['Examples', 'A battery', 'Its own opinions', 'The keyboard'], 'It finds patterns in the examples it was given.'],
          ['m', 'You want a model that recognises dogs. What training data helps most?', ['Labelled photos of dogs and other things', 'Hundreds of photos of one single dog', 'Photos of cats, with no dogs in them', 'A long list of popular dog names'], 'It needs many labelled examples of both dogs and things that are not dogs.'],
          ['m', 'Every dog in your training photos is on grass. What could go wrong?', ['It may mistake grass for a clue that means "dog"', 'It may refuse to look at any photo with a dog', 'It will learn to see only the colour green', 'Nothing, because every photo has a real dog'], 'Models use whatever pattern works in the training data, even a silly one.'],
        ]),
        l('ai-m2', 'When AI gets it wrong', [
          'A chatbot builds its answer by predicting likely words. Likely and true are different things, so it can state something false in a confident voice.',
          'If the training examples leave out a group of people, the model usually works worse for them. That is one kind of bias.',
        ], [
          ['m', 'A chatbot gives you a surprising fact for homework. What should you do?', ['Check it in a reliable source', 'Trust it because it sounds sure', 'Ask it to type louder', 'Delete the chatbot'], 'Confidence tells you nothing about accuracy.'],
          ['m', 'A voice assistant was trained only on adult voices. Who will it probably understand worst?', ['Young children', 'Adults', 'Everyone equally', 'Nobody'], 'It never heard examples of children speaking.'],
          ['n', 'A model labels 50 photos and gets 45 right. What percent is that?', 90, '45 ÷ 50 = 0.90, or 90%.'],
        ]),
      ],
      high: [
        l('ai-h1', 'Training and testing', [
          'If you study from the exact exam paper, a perfect score proves little. Models are the same, so we hold back some data as a test set and never train on it.',
          'A model that does well on training data and badly on new data is overfitting. It memorised the examples and missed the general pattern.',
        ], [
          ['m', 'Training accuracy is 99% and test accuracy is 62%. What is the likely problem?', ['Overfitting', 'Underfitting', 'Too much test data', 'A slow computer'], 'A big gap between the two scores is the classic sign of overfitting.'],
          ['m', 'Which step usually reduces overfitting?', ['Collecting more varied training data', 'Training for longer on the same data', 'Making the model much larger', 'Adding the test set to the training data'], 'Variety makes memorising harder and general patterns more useful.'],
          ['n', 'You have 1,000 examples and hold out 20% for testing. How many are left for training?', 800, '20% of 1,000 is 200, which leaves 800.'],
        ]),
        l('ai-h2', 'Inside a neuron', [
          'An artificial neuron multiplies each input by a weight, adds the results, then adds a bias. Training means adjusting the weights and biases.',
          'The sum then passes through an activation function. ReLU is a common one: it returns the input if positive and 0 otherwise.',
        ], [
          ['n', 'Inputs are 2 and 3, weights are 4 and 1, bias is −5. What is the sum before activation?', 6, '2×4 + 3×1 − 5 = 6.'],
          ['n', 'What does ReLU return for an input of −7?', 0, 'ReLU replaces every negative value with 0.'],
          ['m', 'What changes while a neural network trains?', ['Its weights and biases', 'Its input data', 'The number of pixels in a photo', 'The programming language'], 'Learning is the adjustment of those numbers to reduce error.'],
        ]),
      ],
      college: [
        l('ai-c1', 'Gradient descent', [
          'A loss function scores how wrong a model is. The gradient points in the direction in which loss rises fastest, so we step the other way.',
          'The update rule is `w = w - lr * gradient`, where `lr` is the learning rate. Too large and training can diverge; too small and it crawls.',
        ], [
          ['n', 'The loss is L(w) = w². What is the gradient at w = 3?', 6, 'dL/dw = 2w, which is 6 at w = 3.'],
          ['n', 'With w = 3, gradient 6 and learning rate 0.1, what is the updated w?', 2.4, '3 − 0.1 × 6 = 2.4.'],
          ['m', 'Loss grows larger on every step. What should you try first?', ['Lower the learning rate', 'Raise the learning rate', 'Remove the loss function', 'Shuffle the weights each step'], 'Steps that overshoot the minimum can make the loss climb.'],
        ]),
        l('ai-c2', 'Precision and recall', [
          'Accuracy misleads when classes are unbalanced. If 1% of patients are ill, always answering "healthy" scores 99%.',
          'Precision = TP / (TP + FP): of the cases flagged, how many were real. Recall = TP / (TP + FN): of the real cases, how many were found.',
        ], [
          ['n', 'TP = 30, FP = 10, FN = 20. What is the precision, as a percent?', 75, '30 / (30 + 10) = 0.75.'],
          ['n', 'Same numbers: TP = 30, FP = 10, FN = 20. What is the recall, as a percent?', 60, '30 / (30 + 20) = 0.60.'],
          ['m', 'Missing a disease is far worse than a false alarm. Which metric matters more?', ['Recall', 'Precision', 'Training speed', 'Accuracy'], 'High recall means few real cases slip through.'],
        ]),
      ],
    },
  },
  {
    id: 'coding', name: 'Coding', icon: '{ }',
    tiers: {
      middle: [
        l('code-m1', 'Variables', [
          'A variable is a named place to keep a value. In Python, `score = 10` stores 10 under the name `score`.',
          'You can update it. `score = score + 5` reads the old value, adds 5, and stores the result.',
        ], [
          ['n', 'What is `x` after this runs?\n`x = 4\nx = x + 3`', 7, 'It starts at 4, then 3 is added.'],
          ['m', 'What does `lives = 3` do?', ['Stores 3 in a variable called lives', 'Checks whether lives is equal to 3', 'Adds 3 to the number stored in lives', 'Prints the word lives three times'], 'One equals sign means "store this value".'],
          ['n', 'What is `b` at the end?\n`a = 2\nb = a\na = 9`', 2, '`b` copied the value 2. Changing `a` later does not affect it.'],
        ]),
        l('code-m2', 'Making decisions', [
          'An `if` statement runs code only when something is true. `else` covers every other case.',
          'To compare two values in Python, use `==`. A single `=` stores a value instead.',
        ], [
          ['m', 'What prints?\n`age = 12\nif age > 12:\n    print("A")\nelse:\n    print("B")`', ['B', 'A', 'A and B', 'Nothing'], '12 is not greater than 12, so the else branch runs.'],
          ['m', 'Which line checks whether `x` is 5?', ['if x == 5:', 'if x = 5:', 'x = 5', 'if 5:'], 'Comparison uses two equals signs.'],
          ['m', 'Which comparison is true when `n` is 10?', ['n >= 10', 'n > 10', 'n < 10', 'n == 1'], '`>=` means greater than or equal to.'],
        ]),
      ],
      high: [
        l('code-h1', 'Loops and ranges', [
          'A `for` loop repeats code for each item in a sequence. `range(4)` gives 0, 1, 2, 3: it starts at 0 and stops before 4.',
          'A running total is a common pattern: set `total = 0` before the loop and add to it on each pass.',
        ], [
          ['n', 'How many times does the body of `for i in range(5):` run?', 5, 'It runs for 0, 1, 2, 3 and 4.'],
          ['n', 'What is `total`?\n`total = 0\nfor i in range(4):\n    total += i`', 6, '0 + 1 + 2 + 3 = 6.'],
          ['m', 'Which call produces 1, 2, 3?', ['range(1, 4)', 'range(1, 3)', 'range(3)', 'range(4)'], 'The start is included and the stop is not.'],
        ]),
        l('code-h2', 'Functions', [
          'A function packages code under a name. Parameters are its inputs, and `return` hands a value back.',
          '`print` shows text on screen. `return` gives a value to the calling code. A Python function with no `return` gives back `None`.',
        ], [
          ['n', 'What does `f(3)` return?\n`def f(n):\n    return n * n + 1`', 10, '3 × 3 + 1 = 10.'],
          ['m', 'What is stored in `r`?\n`def g():\n    print(5)\n\nr = g()`', ['None', '5', '"5"', 'An error'], '`g` prints 5 but returns nothing, so `r` is None.'],
          ['m', 'What runs after a `return` line is reached inside a function?', ['Nothing else in that call', 'The rest of the function body', 'The function, from the top again', 'Only the lines that print something'], '`return` ends the call immediately.'],
        ]),
      ],
      college: [
        l('code-c1', 'Big-O notation', [
          'Big-O describes how running time grows with input size n. A single pass over a list is O(n). Comparing every pair is O(n²).',
          'Binary search halves a sorted list on each step, so it is O(log n). Constants are dropped: O(3n) is written O(n).',
        ], [
          ['m', 'Two nested loops each run n times. What is the running time?', ['O(n²)', 'O(n)', 'O(2n)', 'O(log n)'], 'The inner body runs n × n times.'],
          ['n', 'A sorted list has 1,024 items. About how many halvings does binary search need to reach one item?', 10, '2¹⁰ = 1,024.'],
          ['m', 'What does binary search require?', ['Sorted data', 'Unique data', 'Numeric data', 'An even number of items'], 'Discarding half the list is only safe when the order is known.'],
        ]),
        l('code-c2', 'Hash tables', [
          'A hash table turns a key into an array index with a hash function. Lookup, insert and delete take O(1) time on average.',
          'Two keys can land on the same index. That is a collision. If every key collides, lookup degrades to O(n) in a simple chained table.',
        ], [
          ['m', 'What is the average time to look up a key in a hash table?', ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], 'The hash leads almost directly to the right slot.'],
          ['n', 'A table has 8 slots and uses key mod 8. Which slot does key 29 go to?', 5, '29 = 3 × 8 + 5.'],
          ['m', 'With key mod 8, which key collides with 3?', ['11', '10', '8', '4'], '11 mod 8 is also 3.'],
        ]),
      ],
    },
  },
  {
    id: 'science', name: 'Science', icon: '⚗',
    tiers: {
      middle: [
        l('sci-m1', 'Fair tests', [
          'In an experiment, the thing you change on purpose is the independent variable. The thing you measure is the dependent variable.',
          'Everything else should stay the same. If two things change at once, you cannot tell which one caused the result.',
        ], [
          ['m', 'You give plants different amounts of water and measure their height. What is the independent variable?', ['Amount of water', 'Plant height', 'Type of plant', 'Size of the pot'], 'Water is what you change on purpose.'],
          ['m', 'What should stay the same in that experiment?', ['Sunlight and soil', 'The amount of water', 'The height of each plant', 'Nothing has to stay the same'], 'Keeping them constant makes the test fair.'],
          ['m', 'Why repeat an experiment several times?', ['To check the result was not a fluke', 'To get closer to the answer you wanted', 'To change more variables each time', 'To make the graph look more complete'], 'Similar results across trials give you more confidence.'],
        ]),
        l('sci-m2', 'States of matter', [
          'Particles in a solid vibrate in place. In a liquid they slide past each other. In a gas they spread out and move freely.',
          'Heating gives particles more energy. Pure water at sea level melts at 0 °C and boils at 100 °C.',
        ], [
          ['m', 'In which state do particles spread to fill the container?', ['Gas', 'Liquid', 'Solid', 'All three'], 'Gas particles move freely in every direction.'],
          ['m', 'What is it called when a gas turns into a liquid?', ['Condensation', 'Evaporation', 'Melting', 'Freezing'], 'Water droplets on a cold glass are condensation.'],
          ['n', 'At what temperature in °C does pure water boil at sea level?', 100, 'Up a mountain the pressure drops, and so does the boiling point.'],
        ]),
      ],
      high: [
        l('sci-h1', 'Atoms and isotopes', [
          'Protons and neutrons sit in the nucleus, with electrons around it. The number of protons, the atomic number, decides which element it is.',
          'Mass number = protons + neutrons. Isotopes are atoms of one element with different numbers of neutrons.',
        ], [
          ['n', 'Carbon has 6 protons. How many neutrons does carbon-14 have?', 8, '14 − 6 = 8.'],
          ['m', 'What makes an atom gold and not lead?', ['Its number of protons', 'Its number of neutrons', 'Its colour', 'Its temperature'], 'Gold always has 79 protons and lead always has 82.'],
          ['n', 'A neutral sodium atom has 11 protons. It loses one electron. What is its charge?', 1, '11 positive and 10 negative charges leave +1.'],
        ]),
        l('sci-h2', 'Balancing equations', [
          'Atoms are not created or destroyed in a chemical reaction. Each side of the equation must have the same count of every element.',
          'You balance by changing the coefficients in front of formulas. Changing a subscript would make it a different substance.',
        ], [
          ['n', 'Balance: 2 H₂ + O₂ → ? H₂O. What goes in the gap?', 2, '4 hydrogen and 2 oxygen atoms make 2 water molecules.'],
          ['n', 'Balance: N₂ + ? H₂ → 2 NH₃. What goes in the gap?', 3, 'Two NH₃ hold 6 hydrogen atoms, which is 3 H₂.'],
          ['m', 'Why can you not balance water by writing H₂O₂?', ['That is a different substance', 'It is too long', 'Oxygen cannot be written twice', 'It has no hydrogen'], 'H₂O₂ is hydrogen peroxide.'],
        ]),
      ],
      college: [
        l('sci-c1', 'Moles and mass', [
          'One mole is 6.022 × 10²³ particles. Molar mass, in g/mol, converts between grams and moles: n = m / M.',
          'Reaction coefficients are ratios of moles, never of grams. Convert to moles first, then apply the ratio.',
        ], [
          ['n', 'Water has a molar mass of 18 g/mol. How many moles are in 54 g?', 3, '54 / 18 = 3.'],
          ['n', 'In 2 H₂ + O₂ → 2 H₂O, how many moles of O₂ react with 6 mol of H₂?', 3, 'The H₂ to O₂ ratio is 2:1.'],
          ['m', 'What is the limiting reactant?', ['The one that runs out first', 'The one with the smallest mass', 'The one with the largest coefficient', 'The most expensive one'], 'Once it is used up the reaction stops, whatever else remains.'],
        ]),
        l('sci-c2', 'pH and acids', [
          'pH = −log₁₀[H⁺]. Each step of one pH unit is a tenfold change in hydrogen ion concentration.',
          'A strong acid such as HCl dissociates almost completely in water. A weak acid dissociates only partly.',
        ], [
          ['n', 'What is the pH of a 0.001 M HCl solution?', 3, 'HCl dissociates fully, so [H⁺] = 10⁻³.'],
          ['n', 'How many times more H⁺ does a pH 4 solution have than a pH 6 one?', 100, 'Two units is 10 × 10.'],
          ['m', 'Equal concentrations of a strong and a weak acid. Which has the lower pH?', ['The strong acid', 'The weak acid', 'They are equal', 'Neither has a pH'], 'It releases more H⁺.'],
        ]),
      ],
    },
  },
  {
    id: 'bio', name: 'Biology', icon: '❋',
    tiers: {
      middle: [
        l('bio-m1', 'Cells', [
          'All living things are made of cells. The membrane controls what goes in and out. In plant and animal cells, the nucleus holds most of the DNA.',
          'Plant cells also have a stiff cell wall. Those in green parts have chloroplasts, which capture light to make food.',
        ], [
          ['m', 'Which part controls what enters and leaves a cell?', ['Cell membrane', 'Nucleus', 'Chloroplast', 'DNA'], 'It lets some substances through and blocks others.'],
          ['m', 'You see a cell with a cell wall and chloroplasts. What is it most likely from?', ['A leaf', 'A dog', 'A human', 'A fish'], 'Animal cells have neither.'],
          ['m', 'Where is most of the DNA in an animal cell?', ['Nucleus', 'Membrane', 'Cell wall', 'Cytoplasm'], 'A small amount is also found in mitochondria.'],
        ]),
        l('bio-m2', 'Food chains', [
          'Producers such as plants make their own food from sunlight. Consumers eat other organisms. Decomposers break down dead material.',
          'As a rough rule, only about 10% of the energy at one level passes to the next. Most of the rest is used for living or lost as heat.',
        ], [
          ['m', 'In grass → rabbit → fox, which is the producer?', ['Grass', 'Rabbit', 'Fox', 'None'], 'Grass makes its own food using sunlight.'],
          ['n', 'Plants hold 1,000 units of energy. By the 10% rule, how much reaches the animals that eat them?', 100, '10% of 1,000 is 100.'],
          ['m', 'What do decomposers do?', ['Return nutrients to the soil', 'Make their own food from sunlight', 'Hunt and eat the top predators', 'Turn soil into living animals'], 'Fungi and bacteria recycle dead material.'],
        ]),
      ],
      high: [
        l('bio-h1', 'DNA to protein', [
          'DNA pairs A with T and C with G. In transcription, a gene is copied into mRNA, which uses U in place of T.',
          'In translation, a ribosome reads mRNA three bases at a time. Each group of three, a codon, stands for an amino acid or a stop signal.',
        ], [
          ['m', 'A DNA template strand reads TAC. What is the mRNA?', ['AUG', 'ATG', 'UAC', 'GCA'], 'T pairs with A, A with U, and C with G.'],
          ['n', 'How many codons are in an mRNA stretch of 27 bases?', 9, '27 / 3 = 9.'],
          ['m', 'Where does translation happen?', ['At a ribosome', 'In the cell membrane', 'On a chromosome', 'In a vacuole'], 'Ribosomes link amino acids into a protein.'],
        ]),
        l('bio-h2', 'Punnett squares', [
          'You inherit one allele of a gene from each parent. A dominant allele (B) hides a recessive one (b) when both are present.',
          'A Punnett square lists every combination. Crossing Bb with Bb gives BB, Bb, Bb and bb, each equally likely.',
        ], [
          ['n', 'Bb × Bb: what percent chance does each child have of being bb?', 25, 'One of the four boxes is bb.'],
          ['n', 'Bb × bb: what percent chance does each child have of showing the dominant trait?', 50, 'Half the boxes are Bb and half are bb.'],
          ['m', 'Two parents show the dominant trait but have a bb child. What are the parents?', ['Both Bb', 'Both BB', 'One BB and one bb', 'Both bb'], 'Each must carry a hidden b to pass on.'],
        ]),
      ],
      college: [
        l('bio-c1', 'Enzyme kinetics', [
          'Enzymes speed up reactions by lowering activation energy. They do not change the overall ΔG or the equilibrium position.',
          'Michaelis–Menten: v = Vmax[S] / (Km + [S]). Km is the substrate concentration at which v is half of Vmax.',
        ], [
          ['n', 'Vmax = 100 and [S] = Km. What is v?', 50, 'By definition, v is half of Vmax at Km.'],
          ['n', 'Vmax = 120, Km = 2 and [S] = 4. What is v?', 80, '120 × 4 / (2 + 4) = 80.'],
          ['m', 'What does a pure competitive inhibitor do?', ['Raises apparent Km and leaves Vmax unchanged', 'Lowers Vmax and leaves apparent Km unchanged', 'Lowers both Vmax and apparent Km by the same factor', 'Raises Vmax and leaves apparent Km unchanged'], 'Enough substrate can outcompete it, so Vmax is still reachable.'],
        ]),
        l('bio-c2', 'Hardy–Weinberg', [
          'For two alleles, p + q = 1. With random mating and no selection, mutation, migration or drift, genotype frequencies are p², 2pq and q².',
          'You can often observe q² directly as the share showing a recessive trait. Take the square root to get q.',
        ], [
          ['n', '9% of a population shows a recessive trait. What is q?', 0.3, '√0.09 = 0.3.'],
          ['n', 'With q = 0.3, what percent of the population are heterozygous?', 42, '2 × 0.7 × 0.3 = 0.42.'],
          ['m', 'Genotype frequencies differ clearly from p², 2pq, q². What follows?', ['At least one assumption is violated', 'Natural selection must be acting on this gene', 'The gene must have more than two alleles', 'p + q can no longer equal 1 for this gene'], 'Selection is one possibility among several, including nonrandom mating.'],
        ]),
      ],
    },
  },
  {
    id: 'physics', name: 'Physics', icon: '⟿',
    tiers: {
      middle: [
        l('phy-m1', 'Speed', [
          'Average speed is distance divided by time. A bike that covers 20 km in 2 hours averages 10 km/h.',
          'Rearranged, distance = speed × time. Check that the units match before you calculate.',
        ], [
          ['n', 'A car travels 150 km in 3 hours. What is its average speed in km/h?', 50, '150 ÷ 3 = 50.'],
          ['n', 'You walk at 5 km/h for 2 hours. How many km do you cover?', 10, '5 × 2 = 10.'],
          ['m', 'Who is faster: Ana, 100 m in 20 s, or Ben, 60 m in 10 s?', ['Ben', 'Ana', 'They tie', 'Impossible to know'], 'Ben moves at 6 m/s and Ana at 5 m/s.'],
        ]),
        l('phy-m2', 'Forces', [
          'A force is a push or a pull, measured in newtons (N). When forces on an object balance, its motion does not change.',
          'Two forces in the same direction add up. In opposite directions, subtract to find the net force.',
        ], [
          ['n', 'You push a box right with 30 N while friction pushes left with 12 N. What is the net force in N?', 18, '30 − 12 = 18, to the right.'],
          ['m', 'Forces on a moving hockey puck are balanced. What does it do?', ['Keeps moving at the same speed and direction', 'Slows down gradually until it comes to a stop', 'Speeds up slowly in the direction it is moving', 'Stops at once, because no force is pushing it'], 'No net force means no change in motion.'],
          ['m', 'Which force slows a sliding book?', ['Friction', 'Magnetism', 'Buoyancy', 'Sunlight'], 'Friction acts against the sliding motion.'],
        ]),
      ],
      high: [
        l('phy-h1', "Newton's second law", [
          'Net force equals mass times acceleration: F = ma. One newton accelerates 1 kg at 1 m/s².',
          'For the same force, twice the mass gives half the acceleration.',
        ], [
          ['n', 'What net force, in N, accelerates a 4 kg cart at 3 m/s²?', 12, '4 × 3 = 12.'],
          ['n', 'A net force of 20 N acts on a 5 kg object. What is its acceleration in m/s²?', 4, '20 / 5 = 4.'],
          ['m', 'With no air resistance, a heavy and a light ball are dropped together. What happens?', ['They land together', 'The heavy one lands first', 'The light one lands first', 'Neither falls'], 'Gravity pulls harder on the heavy ball, but its larger mass needs that extra force.'],
        ]),
        l('phy-h2', 'Energy', [
          'Kinetic energy is ½mv². Near Earth, gravitational potential energy is mgh. Both are measured in joules.',
          'Without friction, energy changes form and the total stays the same. A falling ball trades mgh for ½mv².',
        ], [
          ['n', 'What is the kinetic energy, in J, of a 2 kg ball moving at 3 m/s?', 9, '½ × 2 × 3² = 9.'],
          ['n', 'Speed doubles. Kinetic energy becomes how many times larger?', 4, 'Speed is squared in ½mv².'],
          ['n', 'With g = 10 m/s², what is the potential energy, in J, of 3 kg raised 2 m?', 60, '3 × 10 × 2 = 60.'],
        ]),
      ],
      college: [
        l('phy-c1', 'Simple harmonic motion', [
          'A mass on an ideal spring obeys mẍ = −kx. The solution oscillates with angular frequency ω = √(k/m).',
          'The period is T = 2π/ω. It does not depend on amplitude, as long as the spring stays linear.',
        ], [
          ['n', 'k = 200 N/m and m = 2 kg. What is ω in rad/s?', 10, '√(200 / 2) = 10.'],
          ['m', 'You double the amplitude of an ideal mass–spring system. What happens to the period?', ['It does not change', 'It becomes twice as long', 'It becomes half as long', 'It rises by a factor of √2'], 'A longer path is covered at a proportionally higher speed.'],
          ['n', 'Mass becomes 4 times larger. By what factor does the period grow?', 2, 'T is proportional to √m.'],
        ]),
        l('phy-c2', "Gauss's law", [
          'The electric flux through any closed surface equals the enclosed charge divided by ε₀. Charge outside adds no net flux.',
          'The law always holds, but it only gives E easily when symmetry makes the field constant over the surface.',
        ], [
          ['m', 'A closed surface encloses +3 μC and −3 μC. What is the net flux?', ['Zero', '3 μC / ε₀', '6 μC / ε₀', 'It depends on the shape'], 'Net enclosed charge is zero.'],
          ['m', 'What is the electric field inside a conductor in electrostatic equilibrium?', ['Zero', 'Equal to the surface field', 'Infinite', 'Proportional to its volume'], 'Any field would move the free charges until it vanished.'],
          ['n', 'You double the distance from a point charge. By what factor does the field strength fall?', 4, 'The field follows 1/r².'],
        ]),
      ],
    },
  },
  {
    id: 'stats', name: 'Statistics', icon: '▥',
    tiers: {
      middle: [
        l('stat-m1', 'Mean and median', [
          'The mean is the total divided by how many values there are. The median is the middle value once they are in order.',
          'One extreme value can drag the mean a long way. The median barely moves.',
        ], [
          ['n', 'What is the mean of 4, 6 and 11?', 7, '21 ÷ 3 = 7.'],
          ['n', 'What is the median of 9, 2, 5, 7, 3?', 5, 'In order: 2, 3, 5, 7, 9. The middle one is 5.'],
          ['m', 'Nine people earn about $40,000 and one earns $5 million. Which describes a typical person better?', ['Median', 'Mean', 'Maximum', 'Range'], 'The one huge salary inflates the mean.'],
        ]),
        l('stat-m2', 'Probability', [
          'When outcomes are equally likely, probability = outcomes you want ÷ all outcomes. It runs from 0 (impossible) to 1 (certain).',
          'A fair coin has no memory. After five heads in a row, the next flip is still 50% heads.',
        ], [
          ['m', 'What is the probability of rolling a 5 or a 6 on a fair six-sided die?', ['1/3', '1/6', '1/2', '5/6'], 'Two of six outcomes is 2/6, or 1/3.'],
          ['n', 'A fair coin lands heads five times. What percent chance does the next flip have of being heads?', 50, 'Past flips do not affect the next one.'],
          ['n', 'A bag has 3 red and 7 blue marbles. What percent chance is there of picking red?', 30, '3 out of 10 is 30%.'],
        ]),
      ],
      high: [
        l('stat-h1', 'Spread', [
          'Standard deviation tells you roughly how far values sit from the mean. A small one means the data are bunched together.',
          'In a normal distribution, about 68% of values fall within 1 standard deviation of the mean and about 95% within 2.',
        ], [
          ['n', 'Scores are normal with mean 70 and SD 5. About what percent fall between 65 and 75?', 68, 'That range is one standard deviation either side.'],
          ['n', 'Mean 70, SD 5. What is the z-score of 80?', 2, '(80 − 70) / 5 = 2.'],
          ['m', 'Which set has the largest standard deviation?', ['1, 50, 99', '49, 50, 51', '50, 50, 50', '45, 50, 55'], 'Its values lie furthest from their mean of 50.'],
        ]),
        l('stat-h2', 'Correlation', [
          'The correlation coefficient r runs from −1 to 1. Values near 0 mean little linear relationship.',
          'Ice cream sales and sunburn rise together because sun drives both. Here the sun is a confounding variable.',
        ], [
          ['m', 'Which r shows the strongest linear relationship?', ['−0.9', '0.5', '0.1', '0.8'], 'Strength is the distance from 0. The sign gives direction.'],
          ['m', 'Towns with more firefighters have more fires. What is the best explanation?', ['Bigger towns have more of both', 'Having more firefighters causes more fires', 'Fires make people move to the town', 'It must be a coincidence'], 'Town size is the confounder.'],
          ['m', 'What gives the best evidence that one thing causes another?', ['A randomised experiment', 'A correlation close to 1', 'A very large online survey', 'A scatter plot with a clear trend'], 'Random assignment balances the confounders on average.'],
        ]),
      ],
      college: [
        l('stat-c1', 'What a p-value means', [
          'A p-value is the probability of data at least as extreme as yours, assuming the null hypothesis is true.',
          'It is not the probability that the null is true. A tiny effect can also have a tiny p-value if the sample is large enough.',
        ], [
          ['m', 'p = 0.03. Which statement is correct?', ['If the null were true, data this extreme would occur about 3% of the time', 'There is a 3% chance that the null is true, given the data that you observed', 'There is a 97% chance that the effect is real and would appear again in a new study', 'The effect is large, because only about 3% of all studies find a value this small'], 'The p-value is calculated under the assumption that the null holds.'],
          ['n', 'You run 100 tests at α = 0.05 and every null is true. How many false positives do you expect?', 5, '100 × 0.05 = 5.'],
          ['m', 'What is a Type II error?', ['Missing a real effect', 'Finding an effect that is not there', 'Using the wrong test', 'Having a small sample'], 'Its probability is β, and power is 1 − β.'],
        ]),
        l('stat-c2', "Bayes' theorem", [
          'P(A|B) = P(B|A) × P(A) / P(B). It updates a prior belief using new evidence.',
          'When a condition is rare, even a good test gives many false positives. Counting people in an imagined crowd makes this easier to see.',
        ], [
          ['n', 'Out of 1,000 people, 10 are ill. A test catches 90% of ill people. How many ill people test positive?', 9, '90% of 10 is 9.'],
          ['n', 'The other 990 are healthy and 10% of them test positive. How many false positives is that?', 99, '10% of 990 is 99.'],
          ['m', 'So 9 true and 99 false positives. If you test positive, what is the chance you are ill?', ['About 8%', 'About 90%', 'About 50%', 'About 1%'], '9 / (9 + 99) ≈ 0.083.'],
        ]),
      ],
    },
  },
];

for (const s of SUBJECTS) for (const tier of TIERS) s.tiers[tier].push(...MORE[s.id][tier]);

// Subjects suggested first for each major.
export const MAJORS = {
  'Computer science': ['coding', 'ai', 'stats'],
  'Data science / Statistics': ['stats', 'ai', 'coding'],
  'Engineering': ['physics', 'coding', 'science'],
  'Biology / Pre-med': ['bio', 'science', 'stats'],
  'Chemistry': ['science', 'physics', 'bio'],
  'Physics': ['physics', 'coding', 'stats'],
  'Mathematics': ['stats', 'coding', 'physics'],
  'Psychology / Social science': ['stats', 'bio', 'ai'],
  'Business / Economics': ['stats', 'ai', 'coding'],
  'Arts / Humanities': ['ai', 'coding', 'stats'],
  'Undecided': ['ai', 'coding', 'science'],
  'Other': ['ai', 'coding', 'science'],
};
