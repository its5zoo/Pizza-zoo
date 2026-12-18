export const categories = [
  "Signature pizzas",
  "Classic pizzas",
  "Gourmet pizzas",
  "Burgers",
  "Pasta",
  "Garlic bread",
  "French fries",
  "Chicken wings",
  "Desserts",
  "Beverages",
  "Combo meals",
  "Family meals",
];
export const menu = [
  [
    "Classic Margherita",
    349,
    1,
    0,
    "San Marzano tomatoes, pools of fresh mozzarella and hand-torn basil on a blistered, wood-fired crust.",
    "#cc2019",
    "The original",
  ],
  [
    "Pepperoni Inferno",
    499,
    1,
    2,
    "Crispy pepperoni cups, red chillies and bubbling mozzarella on a fiery tomato base.",
    "#61151a",
  ],
  [
    "Farmhouse",
    399,
    0,
    1,
    "Sweet peppers, juicy cherry tomatoes, black olives and fragrant basil over molten mozzarella.",
    "#536827",
    "Garden fresh",
  ],
  [
    "Mushroom Truffle",
    549,
    2,
    0,
    "Roasted mushrooms, parmesan curls, rosemary and a whisper of truffle oil on a silky white base.",
    "#282629",
    "A little luxury",
  ],
  [
    "BBQ Chicken",
    479,
    0,
    1,
    "Chargrilled chicken, crunchy red onion and parsley under a sticky ribbon of smoky barbecue sauce.",
    "#71351e",
    "Low and slow",
  ],
  [
    "Peri Peri Chicken",
    499,
    0,
    2,
    "Flame-seared chicken, red chilli rings, slivers of onion and a citrusy peri peri kick.",
    "#c44009",
    "Bring the heat",
  ],
  [
    "Four Cheese",
    529,
    2,
    0,
    "Golden cheddar, milky mozzarella, sharp parmesan and pockets of creamy blue cheese melted to the edges.",
    "#ffbd33",
    "Pure gold",
  ],
  [
    "Hot Honey Chicken",
    279,
    3,
    2,
    "Shatteringly crisp chicken, crunchy slaw and chilli honey mayo in a toasted brioche bun.",
  ],
  [
    "Garden Crunch",
    229,
    3,
    1,
    "Crisp bean and corn patty, melted cheddar, lettuce and a thick slice of tomato.",
  ],
  [
    "Skinny Fries",
    119,
    6,
    0,
    "Golden shoestring potatoes tossed with sea salt and cracked pepper.",
  ],
  [
    "Sticky Fire Wings",
    299,
    7,
    2,
    "Crisp chicken wings lacquered with sweet chilli glaze, spring onions and toasted sesame.",
  ],
  [
    "Rigatoni Rosso",
    299,
    4,
    1,
    "Ridged tubes filled with slow-cooked tomato sauce, garlic, basil and parmesan.",
  ],
  [
    "Wild Mushroom Alfredo",
    339,
    4,
    0,
    "Silky ribbons of fettuccine folded through a buttery parmesan cream with browned mushrooms.",
  ],
  [
    "Garlic Crostini",
    149,
    5,
    0,
    "Golden baguette slices soaked in roasted garlic butter, crisp at the edges and soft inside.",
  ],
  [
    "Fudge & Vanilla",
    199,
    8,
    0,
    "A warm dark chocolate brownie beneath a cold scoop of vanilla and glossy chocolate sauce.",
  ],
  [
    "Mint Lime Fizz",
    109,
    9,
    0,
    "Fresh lime, bruised mint and sparkling soda over crushed ice.",
  ],
  [
    "Ice-cold Cola",
    89,
    9,
    0,
    "Dark, fizzy cola poured over clinking cubes of ice.",
  ],
  [
    "Espresso Tiramisu",
    229,
    8,
    0,
    "Coffee-soaked sponge and clouds of mascarpone under a dark dusting of cocoa.",
  ],
  [
    "Corn Cheese Pockets",
    189,
    5,
    0,
    "Two folded garlic breads bursting with sweetcorn and strings of melted mozzarella.",
  ],
  [
    "Burger Break",
    399,
    10,
    2,
    "One hot honey chicken burger, a regular portion of skinny fries and a 300 ml cola.",
    null,
    null,
    [7, 9, 16],
  ],
  [
    "Naples for Two",
    649,
    10,
    0,
    "One 11″ Margherita, three garlic crostini and two 300 ml mint lime sodas.",
    null,
    null,
    [0, 13, 15],
  ],
  [
    "The Family Feast",
    1299,
    11,
    1,
    "Two 11″ pizzas, Farmhouse and Four Cheese, six garlic crostini and four 300 ml colas.",
    null,
    null,
    [2, 6, 16],
  ],
  [
    "The Fire Pack",
    1449,
    11,
    2,
    "Two 11″ pizzas, BBQ and Peri Peri Chicken, six wings and four 300 ml colas.",
    null,
    null,
    [4, 5, 10],
  ],
].map(([name, price, type, heat, desc, color, tag, bundle], id) => ({
  name,
  price,
  type,
  heat,
  desc,
  color: color || ["#83301c", "#446049", "#943417", "#572130"][id % 4],
  tag,
  bundle,
  id,
  category: [1, 4, 5, 7, 10, 19, 22].includes(id) ? "Non-veg" : "Veg",
  portion:
    type < 3
      ? "9″ pizza"
      : {
          3: "1 burger",
          4: "350 g",
          5: id === 13 ? "3 slices" : "2 pockets",
          6: "120 g",
          7: "6 wings",
          8: "1 serving",
          9: "300 ml",
          10: id === 19 ? "Serves 1" : "Serves 2",
          11: "Serves 4",
        }[type],
}));
export const groups = [
  [
    ["Regular · 9″", 0],
    ["Medium · 11″", 120],
    ["Large · 13″", 240],
  ],
  [
    ["Hand tossed", 0],
    ["Thin & crisp", 0],
    ["Cheese burst", 90],
  ],
  [
    ["Extra mozzarella", 65],
    ["Mushrooms", 45],
    ["Black olives", 40],
    ["Jalapeños", 40],
    ["Bell peppers", 40],
    ["BBQ chicken", 90],
  ],
];
export const plain = (id) => ({ id, size: 0, crust: 0, extras: [], qty: 1 });

export function config(id) {
  const { type, portion } = menu[id];
  if (type < 3) return groups;
  const up = {
    3: ["Double patty", 95],
    4: ["500 g", 99],
    5: ["Double portion", 119],
    6: ["200 g", 60],
    7: ["10 wings", 160],
    9: ["500 ml", 45],
  }[type];
  const extra =
    type === 9
      ? [
          ["No ice", 0],
          ["Light ice", 0],
        ]
      : type === 8
        ? [
            ["Chocolate sauce", 30],
            ["Vanilla scoop", 55],
          ]
        : type === 4
          ? groups[2].slice(0, 3)
          : type >= 10
            ? [
                ["Garlic bread", 149],
                ["Fries", 119],
                ["Cola", 89],
              ]
            : [
                ["Garlic mayo", 25],
                ["Chilli dip", 25],
                ["Cheese sauce", 40],
              ];
  return [[[portion, 0], ...(up ? [up] : [])], [["", 0]], extra];
}
export function amount({ id, size, crust, extras, qty }) {
  const groups = config(id);
  if (id === undefined || (menu[id].type === 9 && extras.length > 1))
    throw Error();
  if (
    ![id, size, crust, qty, ...extras].every(
      (n) => Number.isInteger(n) && n >= 0,
    ) ||
    !Array.isArray(extras) ||
    new Set(extras).size !== extras.length ||
    qty < 1 ||
    qty > 99
  )
    throw Error();
  return (
    qty *
    (menu[id].price +
      groups[0][size][1] +
      groups[1][crust][1] +
      extras.reduce((a, i) => a + groups[2][i][1], 0))
  );
}
export const deliveryOptions = ["Standard", "Express"];
export function bill(cart, code = "", delivery = 0, now = Date.now()) {
  if (![0, 1].includes(delivery)) throw Error();
  const subtotal = cart.reduce((n, x) => n + amount(x), 0),
    fee = (subtotal >= 799 ? 0 : 49) + delivery * 49;
  const discount =
    code === "ZOO15" &&
    subtotal >= 499 &&
    now < Date.parse("2027-02-01T00:00:00+05:30")
      ? Math.min(150, Math.round(subtotal * 0.15))
      : 0;
  return { subtotal, fee, discount, total: subtotal + fee - discount };
}
