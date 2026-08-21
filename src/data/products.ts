export type Product = {
  id: string;
  slug: string;
  name: string;
  gender: "feminino" | "masculino";
  category: string;
  price: number;
  description: string;
  images: string[];
  colors: { name: string; value: string }[];
  sizes: { size: string; available: boolean }[];
  featured: boolean;
  newArrival: boolean;
  collection?: string;
};

export const products: Product[] = [
  {
    id: "1",
    slug: "jaqueta-bomber-azul-marinho",
    name: "Jaqueta Bomber Azul Marinho",
    gender: "masculino",
    category: "Jaquetas",
    price: 349.90,
    description: "Jaqueta leve e versátil para o dia a dia, estilo casual premium.",
    images: ["/Nova pasta/masc (2).png"], 
    colors: [{ name: "Azul Marinho", value: "#000080" }],
    sizes: [
      { size: "P", available: true },
      { size: "M", available: true },
      { size: "G", available: true }
    ],
    featured: true,
    newArrival: true,
    collection: "essenciais"
  },
  {
    id: "2",
    slug: "conjunto-jaqueta-saia-suede",
    name: "Conjunto Jaqueta e Saia Suede",
    gender: "feminino",
    category: "Conjuntos",
    price: 489.90,
    description: "Conjunto em suede caramelo, perfeito para a rotina com muito estilo.",
    images: ["/Nova pasta/fem.png"],
    colors: [{ name: "Caramelo", value: "#D2B48C" }],
    sizes: [
      { size: "PP", available: true },
      { size: "P", available: true },
      { size: "M", available: true }
    ],
    featured: true,
    newArrival: true,
    collection: "novidades"
  },
  {
    id: "3",
    slug: "sueter-trico-off-white",
    name: "Suéter Tricô Off-White",
    gender: "masculino",
    category: "Suéteres",
    price: 289.90,
    description: "Suéter em tricô encorpado com gola alta, conforto e elegância.",
    images: ["/Nova pasta/masc (3).png"],
    colors: [{ name: "Off-White", value: "#F8F8FF" }],
    sizes: [
      { size: "P", available: true },
      { size: "M", available: true },
      { size: "G", available: true }
    ],
    featured: false,
    newArrival: true,
    collection: "essenciais"
  },
  {
    id: "4",
    slug: "conjunto-jaqueta-saia-preto",
    name: "Conjunto Jaqueta e Saia Preto",
    gender: "feminino",
    category: "Conjuntos",
    price: 499.90,
    description: "Look completo com estilo ousado e corte reto.",
    images: ["/Nova pasta/fem (2).png"],
    colors: [{ name: "Preto", value: "#000000" }],
    sizes: [
      { size: "36", available: true },
      { size: "38", available: true },
      { size: "40", available: false }
    ],
    featured: true,
    newArrival: false,
    collection: "essenciais"
  },
  {
    id: "5",
    slug: "camisa-social-cinza",
    name: "Camisa Social Cinza",
    gender: "masculino",
    category: "Camisas",
    price: 249.90,
    description: "Camisa social confortável de manga longa para o dia a dia.",
    images: ["/Nova pasta/masc (4).png"],
    colors: [{ name: "Cinza", value: "#808080" }],
    sizes: [
      { size: "38", available: true },
      { size: "40", available: true },
      { size: "42", available: true }
    ],
    featured: false,
    newArrival: false,
    collection: "essenciais"
  },
  {
    id: "6",
    slug: "look-casual-premium-masculino",
    name: "Look Casual Premium",
    gender: "masculino",
    category: "Conjuntos",
    price: 359.90,
    description: "Combinação essencial para todas as ocasiões.",
    images: ["/Nova pasta/masc (5).png"],
    colors: [{ name: "Variado", value: "#333333" }],
    sizes: [
      { size: "P", available: true },
      { size: "M", available: true }
    ],
    featured: false,
    newArrival: true,
    collection: "essenciais"
  }
];
