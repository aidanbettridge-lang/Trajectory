import type {Config} from "tailwindcss";
const config:Config={content:["./app/**/*.{ts,tsx}","./components/**/*.{ts,tsx}","./lib/**/*.{ts,tsx}"],theme:{extend:{colors:{engi:{50:"#eef8f0",100:"#dff1e2",500:"#36a750",600:"#2d9045",700:"#247d3b",900:"#163d30"}},boxShadow:{card:"0 8px 30px rgba(22,61,48,.08)"}}},plugins:[]};
export default config;
