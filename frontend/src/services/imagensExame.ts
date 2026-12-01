import { baixarImagemExame } from "./api";

// Cache em memória das imagens já baixadas (a rota exige token, então <img src> direto não funciona).
const cache = new Map<string, Promise<string>>();

export function urlImagemExame(exameId: number, tamanho: "original" | "miniatura"): Promise<string> {
  const chave = `${exameId}-${tamanho}`;
  let promessa = cache.get(chave);
  if (!promessa) {
    promessa = baixarImagemExame(exameId, tamanho).then((blob) => URL.createObjectURL(blob));
    promessa.catch(() => cache.delete(chave));
    cache.set(chave, promessa);
  }
  return promessa;
}
