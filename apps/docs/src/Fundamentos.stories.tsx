import type { Meta, StoryObj } from '@storybook/react-vite';
import { themes, type ThemeName, type Mode } from '@williange/tokens';
import { COLOR_GROUPS, hex, isProvisional, onFor, refOf, contrast } from './lib';

const meta: Meta = { title: 'Fundamentos' };
export default meta;
type S = StoryObj;
type G = { app: ThemeName; mode: Mode };

function Head({ title, sub }: { title: string; sub: string }) {
  return (<><h1 className="ds-h1">{title}</h1><p className="ds-meta" style={{ margin: 0 }}>{sub}</p></>);
}

export const Cores: S = {
  render: (_, { globals }) => {
    const { app, mode } = globals as G;
    return (
      <div>
        <Head title="Cores" sub={`Tema ${app}, modo ${mode === 'light' ? 'claro' : 'escuro'}. Use sempre o nome semântico (--ds-color-*), nunca o hex.`} />
        {COLOR_GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="ds-h2">{g.title}</h2>
            <p className="ds-meta">{g.note}</p>
            <div className="ds-grid">
              {g.keys.map((k) => {
                const on = onFor(k); const name = `color-${k}`;
                return (
                  <div className="ds-swatch" key={k}>
                    <div className="ds-swatch-chip" style={{ background: `var(--ds-${name})`, color: on ? `var(--ds-color-${on})` : undefined }}>{on ? 'Aa' : ''}</div>
                    <div className="ds-swatch-body">
                      <div><strong>{k}</strong> {isProvisional(app, mode, name) && <span className="ds-badge">provisório</span>}</div>
                      <code>{hex(app, mode, k)}</code>
                      <div className="ds-meta"><code>{refOf(app, mode, name) ?? ''}</code></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    );
  },
};

export const Contraste: S = {
  render: (_, { globals }) => {
    const { app, mode } = globals as G;
    const rows = contrast[`${app}.${mode}`];
    return (
      <div>
        <Head title="Contraste" sub="WCAG 2.x. Texto precisa de 4,5:1; gráfico e anel de foco, 3:1. Calculado no build e travado em teste." />
        <div className="ds-scroll" tabIndex={0} role="region" aria-label="Tabela de contraste" style={{ marginTop: 24 }}><table className="ds-table">
          <thead><tr><th>Texto</th><th>Fundo</th><th>Amostra</th><th style={{ textAlign: 'right' }}>Razão</th><th style={{ textAlign: 'right' }}>Mínimo</th><th>OK</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.fg + r.bg}>
                <td><code>{r.fg}</code></td><td><code>{r.bg}</code></td>
                <td><span style={{ background: `var(--ds-color-${r.bg})`, color: `var(--ds-color-${r.fg})`, padding: '2px 10px', borderRadius: 6, fontWeight: 700 }}>Aa 123</span></td>
                <td className="num">{r.ratio.toFixed(2)}</td><td className="num">{r.min}</td><td>{r.pass ? 'sim' : 'não'}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    );
  },
};

export const Tipografia: S = {
  render: (_, { globals }) => {
    const { app, mode } = globals as G;
    const t = themes[app][mode];
    const roles = Object.entries(t.type) as [string, { size: number; line: number; weight: number; family: string }][];
    return (
      <div>
        <Head title="Tipografia" sub={`Título em ${t.font.display}, texto em ${t.font.body}, números em ${t.font.num} com algarismos tabulares.`} />
        <div style={{ marginTop: 24, display: 'grid', gap: 20 }}>
          {roles.map(([role, v]) => (
            <div key={role} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 10rem) minmax(0, 1fr)', gap: 16, alignItems: 'baseline', overflowWrap: 'anywhere', borderBottom: '1px solid var(--ds-color-line)', paddingBottom: 12 }}>
              <div className="ds-meta"><strong>{role}</strong><br />{v.size}/{v.line} no celular, cresce na tela larga · {v.weight}{isProvisional(app, mode, `type-${role}-size`) && <> · <span className="ds-badge">provisório</span></>}</div>
              <div style={{ fontFamily: `var(--ds-type-${role}-family)`, fontSize: `var(--ds-type-${role}-size)`, lineHeight: `var(--ds-type-${role}-line)`, fontWeight: `var(--ds-type-${role}-weight)` as any, textTransform: role === 'eyebrow' ? 'uppercase' : undefined, letterSpacing: role === 'eyebrow' ? '0.06em' : undefined }}>
                {role === 'eyebrow' ? 'Próxima etapa' : 'Saldo do mês: R$ 3.284,90'}
              </div>
            </div>
          ))}
        </div>
        <h2 className="ds-h2">Números</h2>
        <div style={{ fontFamily: 'var(--ds-font-num)', fontVariantNumeric: 'tabular-nums', fontSize: 22, lineHeight: 1.4 }}>
          <div>R$ 1.111,11</div><div>R$ 8.888,88</div><div>R$ 3.284,90</div>
        </div>
      </div>
    );
  },
};

export const EspacoRaioMovimento: S = {
  name: 'Espaço, raio e movimento',
  render: (_, { globals }) => {
    const { app, mode } = globals as G;
    const t = themes[app][mode];
    return (
      <div>
        <Head title="Espaço, raio e movimento" sub="Espaço e movimento são iguais em todos os apps; o raio muda por tema." />
        <h2 className="ds-h2">Espaço (base 4 px)</h2>
        <div style={{ display: 'grid', gap: 8 }}>
          {Object.entries(t.space).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <code style={{ width: 120 }}>--ds-space-{k}</code><span className="ds-meta" style={{ width: 48, textAlign: 'right' }}>{v} px</span>
              <div style={{ height: 16, width: v, background: 'var(--ds-color-chart-1)', borderRadius: 3 }} />
            </div>
          ))}
        </div>
        <h2 className="ds-h2">Raio</h2>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {Object.entries(t.radius).map(([k, v]) => (
            <div key={k} style={{ textAlign: 'center' }}>
              <div style={{ width: 96, height: 72, background: 'var(--ds-color-highlight)', border: '1.5px solid var(--ds-color-line)', borderRadius: `var(--ds-radius-${k})` }} />
              <div className="ds-meta">{k} · {v === 999 ? 'pílula' : `${v} px`}{isProvisional(app, mode, `radius-${k}`) && <> · <span className="ds-badge">provisório</span></>}</div>
            </div>
          ))}
        </div>
        <h2 className="ds-h2">Movimento</h2>
        <table className="ds-table"><tbody>
          {Object.entries(t.duration).map(([k, v]) => <tr key={k}><td><code>--ds-duration-{k}</code></td><td className="num">{v} ms</td></tr>)}
          {Object.entries(t.easing).map(([k, v]) => <tr key={k}><td><code>--ds-easing-{k}</code></td><td className="num">cubic-bezier({(v as number[]).join(', ')})</td></tr>)}
          <tr><td><code>--ds-size-touch</code></td><td className="num">{t.size.touch} px</td></tr>
        </tbody></table>
      </div>
    );
  },
};
