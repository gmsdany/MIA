export function BarraDistribuicao({ itens }: { itens: { rotulo: string; valor: number; cor: string }[] }) {
  const total = itens.reduce((s, i) => s + i.valor, 0) || 1;
  return (
    <div className="distribution">
      {itens.map((i) => (
        <div key={i.rotulo} className="distribution-row">
          <span className="distribution-label"><span className={`dot ${i.cor}`} />{i.rotulo}</span>
          <div className="distribution-bar"><span className={i.cor} style={{ width: `${(i.valor / total) * 100}%` }} /></div>
          <strong>{i.valor}</strong>
        </div>
      ))}
    </div>
  );
}
