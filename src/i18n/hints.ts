type HintText = {

  title: string
  formula?: string
  note?: string

}

function defineHints<Id extends string>(hints: Record<Id, HintText>) {

  return hints

}

const pl = defineHints({

  logarithm: { title: 'Definicja logarytmu', formula: 'log₂ 8 = 3, bo 2³ = 8', note: 'Logarytm mówi, do której potęgi podnieść podstawę.' },
  logarithmQuotient: { title: 'Różnica logarytmów', formula: 'log₂ x − log₂ y = log₂ (x : y)', note: 'Działa, gdy podstawy są takie same, a x i y są dodatnie.' },
  powerRules: { title: 'Działania na potęgach', formula: '2³ · 2⁴ = 2³⁺⁴\n2⁷ : 2⁴ = 2⁷⁻⁴', note: 'Przy tej samej podstawie w mnożeniu dodajesz wykładniki, a w dzieleniu je odejmujesz.' },
  negativeExponent: { title: 'Ujemny wykładnik', formula: '2⁻³ = 1/2³' },
  powerSign: { title: 'Potęga liczby ujemnej', formula: '(−2)² = 4\n(−2)³ = −8', note: 'Parzysty wykładnik daje wynik dodatni, a nieparzysty ujemny.' },
  percentMultiplier: { title: 'Zmiana o procent', formula: '+20%  →  · 1,2\n−20%  →  · 0,8', note: 'Drugą zmianę liczysz od nowej ceny, nie od początkowej.' },
  rootFactor: { title: 'Wyłączanie przed pierwiastek', formula: '√98 = √(49 · 2) = 7√2', note: 'Dodawać możesz tylko pierwiastki z takiej samej liczby.' },
  rootSquare: { title: 'Kwadrat pierwiastka', formula: '(√a)² = a', note: 'Dla a większego lub równego 0.' },
  intervals: { title: 'Zapis przedziałów', formula: 'x > 2  →  (2, +∞)\nx ≥ 2  →  [2, +∞)', note: 'Nawias kwadratowy oznacza, że liczba należy do przedziału.' },

  squareFormulas: { title: 'Wzory skróconego mnożenia', formula: '(a + b)² = a² + 2ab + b²\n(a − b)² = a² − 2ab + b²' },

  discriminant: { title: 'Wyróżnik i pierwiastki', formula: 'Δ = b² − 4ac\nx₁ = (−b − √Δ) : (2a)\nx₂ = (−b + √Δ) : (2a)', note: 'Dla równania ax² + bx + c = 0, gdy Δ > 0.' },
  vieta: { title: 'Wzory Viète’a', formula: 'x₁ + x₂ = −b/a\nx₁ · x₂ = c/a', note: 'Szukasz dwóch liczb o takiej sumie i takim iloczynie.' },
  inequalitySign: { title: 'Dzielenie przez liczbę ujemną', formula: '−x < 7  →  x > −7', note: 'Gdy mnożysz lub dzielisz nierówność przez liczbę ujemną, odwróć jej znak.' },

  elimination: { title: 'Przeciwne współczynniki', note: 'Pomnóż równania tak, żeby przy jednej niewiadomej mieć liczby przeciwne, i dodaj równania stronami.' },
  substitutionMethod: { title: 'Podstawianie', note: 'Z jednego równania wyznacz x albo y i wstaw do drugiego. Na koniec sprawdź wynik w obu równaniach.' },

  linearFunction: { title: 'Funkcja liniowa', formula: 'y = ax + b', note: 'a to współczynnik kierunkowy. Punkt leży na wykresie, gdy jego współrzędne spełniają to równanie.' },
  vertex: { title: 'Wierzchołek paraboli', formula: 'W = (p, q)\np = −b : (2a)\nq = f(p)', note: 'Dla funkcji f(x) = ax² + bx + c.' },

  arithmeticTerm: { title: 'Wyraz ciągu arytmetycznego', formula: 'aₙ = a₁ + (n − 1) · r', note: 'r to różnica ciągu.' },
  arithmeticDifference: { title: 'Różnica z dwóch wyrazów', formula: 'r = (a₉ − a₃) : (9 − 3)', note: 'Dzielisz różnicę wyrazów przez różnicę ich numerów.' },
  geometricTerm: { title: 'Wyraz ciągu geometrycznego', formula: 'aₙ = a₁ · qⁿ⁻¹', note: 'q to iloraz ciągu.' },

  pythagoreanIdentity: { title: 'Jedynka trygonometryczna', formula: 'sin²α + cos²α = 1', note: 'Dla kąta ostrego sinus i cosinus są dodatnie.' },
  tangent: { title: 'Tangens', formula: 'tg α = sin α : cos α' },
  trigValues: { title: 'Wartości dla 30°, 45° i 60°', formula: 'sin:  1/2,  √2/2,  √3/2\ncos:  √3/2,  √2/2,  1/2\ntg:  √3/3,  1,  √3', note: 'W każdym wierszu kolejno dla 30°, 45° i 60°.' },

  inscribedAngle: { title: 'Kąt środkowy i wpisany', note: 'Kąt środkowy jest dwa razy większy od kąta wpisanego opartego na tym samym łuku.' },
  triangleAngles: { title: 'Suma kątów trójkąta', formula: 'α + β + γ = 180°' },
  isoscelesAngles: { title: 'Trójkąt równoramienny', note: 'Kąty przy podstawie są równe.' },
  pythagoras: { title: 'Twierdzenie Pitagorasa', formula: 'a² + b² = c²', note: 'c to przeciwprostokątna, czyli bok naprzeciw kąta prostego.' },
  circleArea: { title: 'Pole koła', formula: 'P = πr²' },
  squareDiagonal: { title: 'Przekątna kwadratu', formula: 'd = a√2', note: 'Każda ściana sześcianu jest kwadratem.' },

  slopeFromPoints: { title: 'Współczynnik z dwóch punktów', formula: 'a = (y₂ − y₁) : (x₂ − x₁)' },
  midpoint: { title: 'Środek odcinka', formula: 'S = ((x₁ + x₂) : 2, (y₁ + y₂) : 2)', note: 'Osobno liczysz średnią współrzędnych x i średnią współrzędnych y.' },
  distance: { title: 'Długość odcinka', formula: '|AB| = √((x₂ − x₁)² + (y₂ − y₁)²)', note: 'To twierdzenie Pitagorasa w układzie współrzędnych.' },
  perpendicularLines: { title: 'Proste prostopadłe', formula: 'a₁ · a₂ = −1' },
  parallelLines: { title: 'Proste równoległe', formula: 'a₁ = a₂' },

  cubeDiagonal: { title: 'Przekątna sześcianu', formula: 'd = a√3' },
  cylinderVolume: { title: 'Objętość walca', formula: 'V = πr²h', note: 'Pole podstawy razy wysokość.' },
  coneVolume: { title: 'Objętość stożka', formula: 'V = ⅓πr²h', note: 'Jedna trzecia pola podstawy razy wysokość.' },

  productRule: { title: 'Reguła mnożenia', note: 'Policz możliwości na każdym etapie wyboru i pomnóż te liczby.' },
  noRepeats: { title: 'Bez powtórzeń', note: 'Po każdym wyborze zostaje o jedną możliwość mniej.' },
  pairs: { title: 'Liczba par', formula: 'n · (n − 1) : 2', note: 'Dzielisz przez 2, bo para A i B to ta sama para co B i A.' },

  probability: { title: 'Prawdopodobieństwo', formula: 'P(A) = |A| : |Ω|', note: '|A| to liczba pasujących wyników, a |Ω| to liczba wszystkich wyników.' },
  mean: { title: 'Średnia arytmetyczna', note: 'Dodaj wszystkie liczby i podziel sumę przez to, ile ich jest.' },
  median: { title: 'Mediana', note: 'Ustaw liczby rosnąco. Gdy jest ich nieparzyście wiele, mediana jest w środku.' },

})

const en: typeof pl = {

  logarithm: { title: 'What a logarithm means', formula: 'log₂ 8 = 3, because 2³ = 8', note: 'A logarithm tells you which power to raise the base to.' },
  logarithmQuotient: { title: 'Difference of logarithms', formula: 'log₂ x − log₂ y = log₂ (x : y)', note: 'It works when the bases match and both x and y are positive.' },
  powerRules: { title: 'Rules of powers', formula: '2³ · 2⁴ = 2³⁺⁴\n2⁷ : 2⁴ = 2⁷⁻⁴', note: 'With the same base, add exponents to multiply and subtract them to divide.' },
  negativeExponent: { title: 'Negative exponent', formula: '2⁻³ = 1/2³' },
  powerSign: { title: 'Power of a negative number', formula: '(−2)² = 4\n(−2)³ = −8', note: 'An even exponent gives a positive result and an odd one a negative result.' },
  percentMultiplier: { title: 'Percentage change', formula: '+20%  →  · 1.2\n−20%  →  · 0.8', note: 'The second change applies to the new price, not the original one.' },
  rootFactor: { title: 'Simplifying a root', formula: '√98 = √(49 · 2) = 7√2', note: 'You can only add roots of the same number.' },
  rootSquare: { title: 'Square of a root', formula: '(√a)² = a', note: 'For a greater than or equal to 0.' },
  intervals: { title: 'Writing intervals', formula: 'x > 2  →  (2, +∞)\nx ≥ 2  →  [2, +∞)', note: 'A square bracket means the number belongs to the interval.' },

  squareFormulas: { title: 'Square of a sum and difference', formula: '(a + b)² = a² + 2ab + b²\n(a − b)² = a² − 2ab + b²' },

  discriminant: { title: 'Discriminant and roots', formula: 'Δ = b² − 4ac\nx₁ = (−b − √Δ) : (2a)\nx₂ = (−b + √Δ) : (2a)', note: 'For ax² + bx + c = 0 when Δ > 0.' },
  vieta: { title: 'Vieta’s formulas', formula: 'x₁ + x₂ = −b/a\nx₁ · x₂ = c/a', note: 'Look for two numbers with this sum and this product.' },
  inequalitySign: { title: 'Dividing by a negative number', formula: '−x < 7  →  x > −7', note: 'Flip the sign when you multiply or divide an inequality by a negative number.' },

  elimination: { title: 'Elimination', note: 'Multiply the equations so one unknown has opposite coefficients, then add the equations.' },
  substitutionMethod: { title: 'Substitution', note: 'Find x or y from one equation and put it into the other. Then check the result in both equations.' },

  linearFunction: { title: 'Linear function', formula: 'y = ax + b', note: 'a is the slope. A point is on the graph when its coordinates satisfy this equation.' },
  vertex: { title: 'Vertex of a parabola', formula: 'W = (p, q)\np = −b : (2a)\nq = f(p)', note: 'For f(x) = ax² + bx + c.' },

  arithmeticTerm: { title: 'Term of an arithmetic sequence', formula: 'aₙ = a₁ + (n − 1) · r', note: 'r is the common difference.' },
  arithmeticDifference: { title: 'Difference from two terms', formula: 'r = (a₉ − a₃) : (9 − 3)', note: 'Divide the difference of the terms by the difference of their positions.' },
  geometricTerm: { title: 'Term of a geometric sequence', formula: 'aₙ = a₁ · qⁿ⁻¹', note: 'q is the common ratio.' },

  pythagoreanIdentity: { title: 'Pythagorean identity', formula: 'sin²α + cos²α = 1', note: 'For an acute angle, both sine and cosine are positive.' },
  tangent: { title: 'Tangent', formula: 'tan α = sin α : cos α' },
  trigValues: { title: 'Values for 30°, 45° and 60°', formula: 'sin:  1/2,  √2/2,  √3/2\ncos:  √3/2,  √2/2,  1/2\ntan:  √3/3,  1,  √3', note: 'Each row goes in order: 30°, 45°, 60°.' },

  inscribedAngle: { title: 'Central and inscribed angles', note: 'A central angle is twice the inscribed angle on the same arc.' },
  triangleAngles: { title: 'Angles in a triangle', formula: 'α + β + γ = 180°' },
  isoscelesAngles: { title: 'Isosceles triangle', note: 'The base angles are equal.' },
  pythagoras: { title: 'Pythagorean theorem', formula: 'a² + b² = c²', note: 'c is the hypotenuse, the side opposite the right angle.' },
  circleArea: { title: 'Area of a circle', formula: 'P = πr²' },
  squareDiagonal: { title: 'Diagonal of a square', formula: 'd = a√2', note: 'Every face of a cube is a square.' },

  slopeFromPoints: { title: 'Slope from two points', formula: 'a = (y₂ − y₁) : (x₂ − x₁)' },
  midpoint: { title: 'Midpoint', formula: 'S = ((x₁ + x₂) : 2, (y₁ + y₂) : 2)', note: 'Average the x coordinates and the y coordinates separately.' },
  distance: { title: 'Length of a segment', formula: '|AB| = √((x₂ − x₁)² + (y₂ − y₁)²)', note: 'This is the Pythagorean theorem on the coordinate plane.' },
  perpendicularLines: { title: 'Perpendicular lines', formula: 'a₁ · a₂ = −1' },
  parallelLines: { title: 'Parallel lines', formula: 'a₁ = a₂' },

  cubeDiagonal: { title: 'Diagonal of a cube', formula: 'd = a√3' },
  cylinderVolume: { title: 'Volume of a cylinder', formula: 'V = πr²h', note: 'Base area times height.' },
  coneVolume: { title: 'Volume of a cone', formula: 'V = ⅓πr²h', note: 'One third of the base area times height.' },

  productRule: { title: 'Multiplication rule', note: 'Count the options at each stage and multiply those numbers.' },
  noRepeats: { title: 'No repeats', note: 'After each choice, there is one option fewer.' },
  pairs: { title: 'Number of pairs', formula: 'n · (n − 1) : 2', note: 'Divide by 2 because A and B is the same pair as B and A.' },

  probability: { title: 'Probability', formula: 'P(A) = |A| : |Ω|', note: '|A| is the number of matching outcomes and |Ω| is the number of all outcomes.' },
  mean: { title: 'Mean', note: 'Add all the numbers and divide the sum by how many there are.' },
  median: { title: 'Median', note: 'Put the numbers in order. With an odd count, the median is the one in the middle.' },

}

export const hints = { pl, en }