const cabbageReviews = [
  {
    author: "Kristin Watson",
    rating: 5,
    date: "2025-07-11",
    portrait: "/shopery/demo-review-0.png",
    comment:
      "Crisp leaves and a tender centre. We used half in a salad and saved the rest for soup.",
  },
  {
    author: "Jane Cooper",
    rating: 4,
    date: "2025-07-06",
    comment:
      "The outer leaves were quite large, just right for wrapping rice and vegetables.",
  },
  {
    author: "Jacob Jones",
    rating: 5,
    date: "2025-07-03",
    portrait: "/shopery/demo-review-1.png",
    comment: "Arrived fresh and held its crunch in a quick stir-fry.",
  },
  {
    author: "Ralph Edwards",
    rating: 5,
    date: "2025-06-29",
    portrait: "/shopery/demo-review-2.png",
    comment: "A generous head of cabbage. Plenty for two family meals.",
  },
  {
    author: "Sam",
    rating: 4,
    date: "2025-06-18",
    comment: "Nice mild flavour, especially with ginger and garlic.",
  },
];
export const samples = [
  ["Vine tomatoes", "1ce93.png", "Vegetables"],
  ["Orchard apples", "9424a.png", "Fruit"],
  ["Fresh cauliflower", "b162a.png", "Vegetables"],
  ["Surjapur mango", "1b7b7.png", "Fruit"],
  ["Green lettuce", "c3d31.png", "Vegetables"],
  [
    "Chinese cabbage",
    "cabbage-4.jpg",
    "Vegetables",
    "cabbage-5.jpg",
    "cabbage-6.jpg",
    "cabbage-7.jpg",
  ],
  ["Green chilli", "1171f.png", "Vegetables"],
  ["Fresh eggplant", "4c8e3.png", "Vegetables"],
].map(([name, file, category, ...extra], i) => ({
  id: String(i + 1),
  name,
  category,
  price: 1499,
  currency: "USD",
  stock: 20,
  unit: "1 kg",
  images: [file, ...extra].map((image) => "/shopery/" + image),
  description: "Fresh seasonal produce, selected for your weekly shop.",
  ...(file === "cabbage-4.jpg"
    ? {
        sku: "CAB-06",
        rating: 4.6,
        reviews: cabbageReviews,
        description:
          "Chinese cabbage has crisp, pale ribs and tender green leaves with a mild, sweet flavour. Slice it thinly for salads, or add the ribs to a stir-fry before the leaves.\n\nKeep the cabbage chilled and wash the leaves just before use.",
      }
    : { reviews: [] }),
}));
