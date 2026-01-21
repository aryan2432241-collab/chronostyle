import { generateProducts } from '../dist/src/constants.js';
try {
  console.log("Generating products...");
  const products = generateProducts(5);
  console.log("Success:", products);
} catch (e) {
  console.error("Error:", e);
}
