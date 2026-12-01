// Testes do modo Procurar: node testes/procurar.js (na raiz do repositório)
// Extrai o <script id="logica-procurar"> do web/autobatch.html e confere a leitura dos XML dos
// batches e a procura dos números (sem ficheiros reais). Pára ao primeiro caso errado.
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "web", "autobatch.html"), "utf8");
const m = html.match(/<script id="logica-procurar">([\s\S]*?)<\/script>/);
if (!m) { console.log('FALHOU: não encontrei o <script id="logica-procurar">'); process.exit(1); }
const P = new Function(`${m[1]}\nreturn Procurar;`)();

let casos = 0;
function igual(obtido, esperado, descricao) {
  casos++;
  const a = JSON.stringify(obtido), b = JSON.stringify(esperado);
  if (a !== b) { console.log(`FALHOU: ${descricao}: esperado ${b}, obtido ${a}`); process.exit(1); }
}

function batch(nome, id, encomendas, extra = "") {
  const texto = `<?xml version="1.0"?>\n<batch>\n${id ? `<batch-id>${id}</batch-id>\n` : ""}${extra}` +
    encomendas.map(([oid, imgs]) => `<order>\n<order-id>${oid}</order-id>\n` +
      imgs.map(c => (c === null ? `<image file="a.jpg"/>` : `<image file="a.jpg" copies="${c}"/>`)).join("\n") + "\n</order>\n").join("") +
    "</batch>\n";
  return { chave: nome, nome, texto, ...P.lerBatch(nome, texto) };
}

const b1 = batch("B_1201.xml", "1201", [["3480140_2060001", [null, null]], ["3480153_2060002", [3, 2]]]);
const b2 = batch("B_1203.xml", "1203", [["3480250_2060100", [1]], ["3480300_2060101", [1]]], "<nota>Ref 3480178</nota>\n");
const b3 = batch("lote 1207.xml", null, [["3480400_2060200", [1]]]);
const lidos = [b1, b2, b3];

igual(b1.batchId, "1201", "batch-id lido do XML");
igual(b3.batchId, "1207", "sem batch-id: último número do nome");
igual([b1.min, b1.max], [3480140, 3480153], "intervalo do batch");
igual(b1.encomendas.map(e => [e.orderId, e.imagens, e.copias]), [["3480140_2060001", 2, 2], ["3480153_2060002", 2, 5]], "imagens e cópias");
// <?xml> = linha 1, <batch> = 2, <batch-id> = 3; cada encomenda: <order>, <order-id>, uma linha por imagem, </order>
igual(b1.encomendas.map(e => [e.linhaInicio, e.linhaFim]), [[4, 8], [9, 13]], "linhas das encomendas");
igual(b2.encomendas.map(e => [e.linhaInicio, e.linhaFim]), [[5, 8], [9, 12]], "linhas com uma linha antes das encomendas");
const numaLinha = P.lerBatch("x.xml", "<batch><order><order-id>1_2</order-id><image/></order>\r\n<order><order-id>3_4</order-id></order></batch>");
igual(numaLinha.encomendas.map(e => [e.linhaInicio, e.linhaFim]), [[1, 1], [2, 2]], "encomendas numa só linha (com CRLF)");

igual(P.termos("3480250 3480178\n3480153, 3480140;3480250  "), ["3480250", "3480178", "3480153", "3480140"], "termos sem repetidos");
igual(P.termos("   "), [], "sem termos");

const h = t => P.procurar(t, lidos).map(x => [x.ficheiro.batchId, x.encomenda ? x.encomenda.orderId : "linha " + x.linha]);
igual(h("3480140"), [["1201", "3480140_2060001"]], "encontrado na encomenda");
igual(h("2060002"), [["1201", "3480153_2060002"]], "número do item");
igual(h("3480178"), [["1203", "linha 4"]], "fora de uma encomenda: linha");
igual(h("348014"), [], "número parcial não conta");
igual(h("34801401"), [], "número maior não conta");
igual(P.procurar("3480145", lidos).length, 0, "não existe");
igual(P.nota("3480145", lidos), "Está dentro do intervalo do batch 1201, mas não aparece lá.", "nota: dentro do intervalo");
igual(P.nota("3480200", lidos), "Nenhum ficheiro carregado cobre este número. Ficaria entre o batch 1201 e o 1203.", "nota: entre batches");
igual(P.nota("3490000", lidos), "Nenhum ficheiro carregado cobre este número. Todos os carregados são anteriores (último: batch 1207).", "nota: depois de todos");
igual(P.nota("3000000", lidos), "Nenhum ficheiro carregado cobre este número. Todos os carregados são posteriores (primeiro: batch 1201).", "nota: antes de todos");
igual(P.nota("abc", lidos), "Não aparece em nenhum ficheiro carregado.", "nota: não é número");
igual(P.SALTAR.test("x_label.pdf") && P.SALTAR.test("foto.JPG") && !P.SALTAR.test("B_1201.xml"), true, "ficheiros a saltar");

console.log(`OK: ${casos} casos`);
