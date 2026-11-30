// Testes do sinal "24 horas" do Agrupar: node testes/batches24.js (na raiz do repositório)
// Extrai o <script id="logica"> do web/autobatch.html e confere o Logica.e24Horas com o texto das
// páginas como o pdf.js o devolve (pedaços juntos por espaços). Pára ao primeiro caso errado.
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "web", "autobatch.html"), "utf8");
const m = html.match(/<script id="logica">([\s\S]*?)<\/script>/);
if (!m) { console.log('FALHOU: não encontrei o <script id="logica">'); process.exit(1); }
const L = new Function(`${m[1]}\nreturn Logica;`)();

let casos = 0;
function igual(obtido, esperado, descricao) {
  casos++;
  if (obtido !== esperado) { console.log(`FALHOU: ${descricao}: esperado ${esperado}, obtido ${obtido}`); process.exit(1); }
}

// Express real (6518707_1489629, 20/08/2026): produto da tabela com "24 Horas"
igual(L.e24Horas("55 Impress„o 24 H - 10x15 DPII Lustre Item Produtos Acabamentos Qtd 2870950 " +
  "Impressão Fotográfica - Impressões 24 Horas - 10x15 55 Tipo de Papel: DPII Lustre"), true, "Express 24 Horas");
// Só a lista da direita (é da encomenda toda) não conta
igual(L.e24Horas("55 Impress„o 24 H - 10x15 DPII Lustre"), false, "Express: só a lista da direita");
// Dreambooks reais (3485545_2080082 e 3486376_2082705, 28-29/11/2026): categoria "Fotos 24H"
igual(L.e24Horas("Item Produto Acabamento Qtd 2080082 10 x 15 cm - Express 28 › Tipo de Papel Matte " +
  "Ficheiros de Fotos 24H › 10 x 15 cm - Express"), true, "Dreambooks Fotos 24H");
igual(L.e24Horas("Ficheiros de Fotos 24 H › 10 x 15 cm"), true, "Dreambooks Fotos 24 H (com espaço)");
// Normais e falsos parecidos
igual(L.e24Horas("2870950 Impressão Fotográfica - 10x15 55 Tipo de Papel: DPII Lustre"), false, "Express normal");
igual(L.e24Horas("Ficheiros de Fotos › 10 x 15 cm"), false, "Dreambooks normal");
igual(L.e24Horas("Rua 24 de Julho 124 Horta x124 Horas.jpg Fotos 240 Hd"), false, "24 de Julho / x124 / 240");

console.log(`OK: ${casos} casos`);
