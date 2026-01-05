import { decode } from "npm:whatwg-encoding";

const csvBytes = await Deno.readFile('./data.csv');
const csvText = decode(csvBytes, 'euc-kr');
console.log(csvText.slice(0, 200));