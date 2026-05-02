import living from "@/assets/lookbook-living.jpg";
import bedroom from "@/assets/lookbook-bedroom.jpg";
import festive from "@/assets/lookbook-festive.jpg";

export type Lookbook = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  pieces: string[];
};

export const lookbooks: Lookbook[] = [
  {
    id: "living",
    title: "The Warm Living Room",
    subtitle: "Cream curtains · Maroon cushions · Jute textures",
    image: living,
    pieces: ["Curtains", "Cushion Covers", "Sofa Covers"],
  },
  {
    id: "bedroom",
    title: "The Calm Bedroom",
    subtitle: "Indigo block-print bedsheet · Layered quilt",
    image: bedroom,
    pieces: ["Bedsheets", "Quilts", "Pillow Covers"],
  },
  {
    id: "festive",
    title: "The Festive Diwan",
    subtitle: "Maroon & gold for celebrations at home",
    image: festive,
    pieces: ["Diwan Sets", "Cushion Covers", "Table Runners"],
  },
];