/**
 * Prévia local das imagens antes do envio.
 * Navegadores não exibem .pgm (formato do dataset Mini-MIAS), então esse
 * formato é decodificado aqui e desenhado em um canvas.
 */

export const EXTENSOES_ACEITAS = [".png", ".jpg", ".jpeg", ".pgm", ".bmp"];
export const TAMANHO_MAXIMO_MB = 20;

export interface Previa {
  url: string;
  largura: number;
  altura: number;
}

export function validarArquivo(arquivo: File): string | null {
  const nome = arquivo.name.toLowerCase();
  if (!EXTENSOES_ACEITAS.some((ext) => nome.endsWith(ext))) {
    return "Formato não suportado. Selecione uma imagem PNG, JPG, JPEG, PGM ou BMP.";
  }
  if (arquivo.size === 0) return "O arquivo selecionado está vazio.";
  if (arquivo.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
    return `A imagem tem mais de ${TAMANHO_MAXIMO_MB} MB. Reduza o tamanho e tente novamente.`;
  }
  return null;
}

function decodificarPgm(buffer: ArrayBuffer): Previa {
  const bytes = new Uint8Array(buffer);
  let pos = 0;
  const lerToken = (): string => {
    // pula espaços e comentários
    while (pos < bytes.length) {
      const c = bytes[pos];
      if (c === 35) { // '#'
        while (pos < bytes.length && bytes[pos] !== 10) pos++;
      } else if (c === 32 || c === 9 || c === 10 || c === 13) {
        pos++;
      } else break;
    }
    let token = "";
    while (pos < bytes.length && ![32, 9, 10, 13].includes(bytes[pos])) token += String.fromCharCode(bytes[pos++]);
    return token;
  };

  const magico = lerToken();
  if (magico !== "P5" && magico !== "P2") throw new Error("PGM inválido");
  const largura = Number(lerToken());
  const altura = Number(lerToken());
  const maximo = Number(lerToken());
  if (!largura || !altura || !maximo) throw new Error("PGM inválido");

  const total = largura * altura;
  const cinza = new Uint8ClampedArray(total);
  if (magico === "P5") {
    pos++; // um único espaço separa o cabeçalho dos dados
    const doisBytes = maximo > 255;
    for (let i = 0; i < total; i++) {
      const v = doisBytes ? (bytes[pos + i * 2] << 8) | bytes[pos + i * 2 + 1] : bytes[pos + i];
      cinza[i] = (v / maximo) * 255;
    }
  } else {
    for (let i = 0; i < total; i++) cinza[i] = (Number(lerToken()) / maximo) * 255;
  }

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");
  const dados = ctx.createImageData(largura, altura);
  for (let i = 0; i < total; i++) {
    dados.data[i * 4] = dados.data[i * 4 + 1] = dados.data[i * 4 + 2] = cinza[i];
    dados.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(dados, 0, 0);
  return { url: canvas.toDataURL("image/png"), largura, altura };
}

function carregarNativa(arquivo: File): Promise<Previa> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => resolve({ url, largura: img.naturalWidth, altura: img.naturalHeight });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Imagem ilegível"));
    };
    img.src = url;
  });
}

export async function gerarPrevia(arquivo: File): Promise<Previa> {
  if (arquivo.name.toLowerCase().endsWith(".pgm")) {
    return decodificarPgm(await arquivo.arrayBuffer());
  }
  return carregarNativa(arquivo);
}

export function liberarPrevia(previa: Previa | null) {
  if (previa?.url.startsWith("blob:")) URL.revokeObjectURL(previa.url);
}
