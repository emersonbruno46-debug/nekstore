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
    slug: "jaqueta-casual-masculina",
    name: "Jaqueta Casual",
    gender: "masculino",
    category: "Jaquetas",
    price: 349.90,
    description: "Jaqueta leve para o dia a dia, estilo casual premium.",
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
    slug: "blusa-feminina-casual",
    name: "Blusa Feminina Casual",
    gender: "feminino",
    category: "Blusas",
    price: 289.90,
    description: "Blusa casual confortável, perfeita para a rotina com muito estilo.",
    images: ["/Nova pasta/fem.png"],
    colors: [{ name: "Creme", value: "#F5F5DC" }],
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
    slug: "camisa-polo-basica",
    name: "Camisa Polo Básica",
    gender: "masculino",
    category: "Camisas",
    price: 189.90,
    description: "Camisa polo confortável de algodão piquet.",
    images: ["/Nova pasta/masc (3).png"],
    colors: [{ name: "Branco", value: "#FFFFFF" }],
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
    slug: "calca-jeans-reta-feminina",
    name: "Calça Reta Feminina",
    gender: "feminino",
    category: "Calças",
    price: 229.90,
    description: "Calça com corte reto, essencial no guarda-roupa.",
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
    slug: "camisa-manga-longa-masculina",
    name: "Camisa Manga Longa",
    gender: "masculino",
    category: "Camisas",
    price: 249.90,
    description: "Camisa confortável para o dia a dia.",
    images: ["/Nova pasta/masc (4).png"],
    colors: [{ name: "Bege", value: "#F5F5DC" }],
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
    slug: "camiseta-basica-masculina",
    name: "Camiseta Básica Masculina",
    gender: "masculino",
    category: "Camisetas",
    price: 159.90,
    description: "Camiseta de malha canelada, ajustada e confortável.",
    images: ["/Nova pasta/masc (5).png"],
    colors: [{ name: "Cinza", value: "#808080" }],
    sizes: [
      { size: "P", available: true },
      { size: "M", available: true }
    ],
    featured: false,
    newArrival: true,
    collection: "essenciais"
  }
];
