"use client";
import { useEffect } from "react";
const CSS = `
  :root{--bg:#31302d;--panel:#242321;--texto:#eef4f4;--neon:#5ce1e6;--linea:rgba(238,244,244,.15)}
  *{margin:0;padding:0;box-sizing:border-box}
  html{scroll-behavior:smooth}
  .viw-site{background:var(--bg);color:var(--texto);font-family:Inter,system-ui,sans-serif;min-height:100vh;overflow-x:hidden}
  .fondo{position:fixed;inset:0;z-index:-2;background:radial-gradient(ellipse 60% 45% at 50% -5%,rgba(92,225,230,.16),transparent 65%),radial-gradient(ellipse 45% 35% at 88% 30%,rgba(92,225,230,.08),transparent 60%),radial-gradient(ellipse 50% 40% at 8% 78%,rgba(92,225,230,.06),transparent 60%),var(--bg)}
  .portal{position:fixed;left:50%;top:-340px;width:760px;height:760px;transform:translateX(-50%);z-index:-1;border-radius:50%;background:conic-gradient(from 0deg,transparent 0deg,rgba(92,225,230,.20) 40deg,transparent 90deg,rgba(92,225,230,.10) 160deg,transparent 210deg,rgba(92,225,230,.18) 300deg,transparent 360deg);filter:blur(38px);animation:girar 26s linear infinite}
  @keyframes girar{to{transform:translateX(-50%) rotate(360deg)}}
  .rejilla{position:fixed;inset:0;z-index:-1;background-image:linear-gradient(rgba(238,244,244,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(238,244,244,.035) 1px,transparent 1px);background-size:56px 56px;mask-image:radial-gradient(ellipse 80% 55% at 50% 0%,black,transparent 75%)}
  main{display:flex;flex-direction:column;align-items:center;padding:72px 24px 48px;text-align:center}
  .revelar{opacity:0;transform:translateY(26px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
  .revelar.visible{opacity:1;transform:none}
  .globito{display:inline-flex;align-items:center;gap:10px;border:1px solid rgba(92,225,230,.45);background:rgba(92,225,230,.08);color:var(--neon);border-radius:999px;padding:9px 22px;font-family:'IBM Plex Mono',monospace;font-size:11.5px;font-weight:500;letter-spacing:2.5px;margin-bottom:32px;box-shadow:inset 0 0 16px rgba(92,225,230,.08)} .punto-vivo{width:7px;height:7px;border-radius:50%;background:var(--neon);box-shadow:0 0 10px var(--neon);animation:pulso 2s ease-in-out infinite} @keyframes pulso{0%,100%{opacity:1}50%{opacity:.35}}
  h1{font-family:Poppins,sans-serif;font-size:clamp(34px,6.5vw,58px);font-weight:600;line-height:1.12;max-width:800px;letter-spacing:-.5px}
  h1 em{color:var(--neon);font-style:normal;text-shadow:0 0 26px rgba(92,225,230,.5)}
  p.sub{color:rgba(238,244,244,.74);font-size:16.5px;line-height:1.7;max-width:620px;margin:26px auto 8px}
  section{max-width:860px;width:100%;margin-top:64px;text-align:left}
  section h3{font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:600;letter-spacing:3.5px;text-transform:uppercase;color:var(--neon);margin-bottom:26px;text-align:center}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
  .punto{border:1px solid var(--linea);border-radius:16px;padding:24px;background:rgba(36,35,33,.62);backdrop-filter:blur(6px);transition:border-color .3s,transform .3s,box-shadow .3s}
  .punto:hover{border-color:rgba(92,225,230,.55);transform:translateY(-3px);box-shadow:0 14px 34px rgba(92,225,230,.10)}
  .icono{width:46px;height:46px;border:1px solid rgba(92,225,230,.45);border-radius:50%;background:rgba(92,225,230,.06);display:flex;align-items:center;justify-content:center;margin-bottom:16px;box-shadow:inset 0 0 14px rgba(92,225,230,.10)}
  .icono svg{width:20px;height:20px;stroke:var(--neon);fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  .punto h4{font-family:Poppins,sans-serif;font-size:16px;font-weight:600;margin-bottom:8px}
  .punto p{font-size:13.5px;line-height:1.65;color:rgba(238,244,244,.76)}
  .casos{display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:20px;max-width:860px;width:100%}
  a.caso{display:block;text-decoration:none;color:var(--texto);border:1px solid var(--linea);border-radius:20px;overflow:hidden;text-align:left;background:rgba(36,35,33,.72);transition:border-color .3s,transform .3s,box-shadow .3s}
  a.caso:hover{border-color:var(--neon);transform:translateY(-4px);box-shadow:0 18px 44px rgba(92,225,230,.16)}
  .caso .foto{position:relative;height:205px;overflow:hidden}
  .caso img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
  a.caso:hover img{transform:scale(1.06)}
  .envivo{position:absolute;top:14px;right:14px;z-index:2;display:inline-flex;align-items:center;gap:7px;background:rgba(10,40,38,.78);border:1px solid rgba(46,230,168,.5);color:#2ee6a8;font-family:'IBM Plex Mono',monospace;font-size:10.5px;font-weight:500;letter-spacing:2px;padding:6px 13px;border-radius:999px;backdrop-filter:blur(6px)} .envivo .punto-vivo{background:#2ee6a8;box-shadow:0 0 10px #2ee6a8;width:6px;height:6px} .caso .foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(36,35,33,.85))}
  .caso .cuerpo{padding:24px 26px 28px}
  .caso .tipo{font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;letter-spacing:2.5px;text-transform:uppercase;color:var(--neon);margin-bottom:10px}
  .caso h2{font-family:Poppins,sans-serif;font-size:28px;font-weight:600;margin-bottom:10px}
  .caso p{font-size:14px;line-height:1.65;color:rgba(238,244,244,.78)}
  .caso .entrar{font-size:13px;font-weight:600;color:var(--neon);margin-top:18px;display:inline-flex;align-items:center;gap:7px}
  .caso .entrar svg{width:15px;height:15px;stroke:var(--neon);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .3s}
  a.caso:hover .entrar svg{transform:translateX(4px)}
  footer{margin-top:68px;font-size:12px;color:rgba(238,244,244,.55);letter-spacing:1.5px;text-align:center}
  footer a{color:var(--texto);text-decoration:none}
  @media (prefers-reduced-motion:reduce){.portal{animation:none}.revelar{opacity:1;transform:none;transition:none}}
`;
const HTML = `
<div class="fondo"></div><div class="portal"></div><div class="rejilla"></div>
<main>
  <span class="globito revelar"><span class="punto-vivo"></span>ECOSISTEMA DIGITAL · SHOWROOM INTERACTIVO</span>
  <h1 class="revelar">Recorre el proyecto <em>antes de que exista</em></h1>
  <p class="sub revelar">En preventa no hay obra que visitar. El showroom es la visita: tu cliente recorre el proyecto, ve disponibilidad en tiempo real y cotiza, todo en un solo enlace que se manda por WhatsApp o se pone en tu pauta.</p>

  <section>
    <h3 class="revelar">Qué mejora en tu proceso comercial</h3>
    <div class="grid">
      <div class="punto revelar"><div class="icono"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg></div><h4>El cliente llega decidido</h4><p>Quien ya recorrió el proyecto llega a la conversación imaginándose dentro. Las pláticas son de mejor calidad y avanzan más rápido.</p></div>
      <div class="punto revelar"><div class="icono"><svg viewBox="0 0 24 24"><path d="M4 19V10M9.5 19V5M15 19v-8M20 19V8"/></svg></div><h4>Disponibilidad en tiempo real</h4><p>Tu equipo externo ve qué está libre, apartado o vendido sin llamadas ni hojas desactualizadas. Una sola fuente de verdad.</p></div>
      <div class="punto revelar"><div class="icono"><svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg></div><h4>Cotización al momento</h4><p>Precio, enganche y mensualidades claros desde el enlace. El prospecto se califica solo antes de ocupar a un asesor.</p></div>
      <div class="punto revelar"><div class="icono"><svg viewBox="0 0 24 24"><path d="M10 14a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 5.9"/><path d="M14 10a5 5 0 0 0-7.1 0L4.5 12.4a5 5 0 0 0 7.1 7.1L13 18.1"/></svg></div><h4>Un enlace para todo</h4><p>Sirve desde tu pauta, se manda cuando un prospecto pregunta y se comparte de boca en boca. Se explica solo, sin sobre explicar.</p></div>
      <div class="punto revelar"><div class="icono"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c.6-3.2 2.9-5 6-5s5.4 1.8 6 5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16.5 15.2c2.4.3 4 1.9 4.5 4.8"/></svg></div><h4>Roles para tu equipo</h4><p>Vista pública para el cliente, herramientas para el asesor y control para administración. Cada quien ve lo que le toca.</p></div>
      <div class="punto revelar"><div class="icono"><svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M10 21v-6h4v6"/></svg></div><h4>Se vende sin obra</h4><p>Tienes el terreno, el proyecto y la visión. El showroom pone el desarrollo frente al cliente meses o años antes de construir.</p></div>
    </div>
  </section>

  <section>
    <h3 class="revelar">Ejemplos en vivo</h3>
    <div class="casos">
      <a class="caso revelar" href="https://viw.ultea.space/miravel">
        <div class="foto"><span class="envivo"><span class="punto-vivo"></span>EN VIVO</span><img src="https://viw.ultea.space/miravel/covers/08-casa-de-las-virtudes.webp" alt="Casa de las Virtudes, Miravel"></div>
        <div class="cuerpo">
          <div class="tipo">Lotificación en preventa</div>
          <h2>Miravel</h2>
          <p>Masterplan vivo con disponibilidad en tiempo real, recorrido 360, sesiones para cliente, asesor y administrativo, y cotizador con corrida financiera.</p>
          <span class="entrar">Entrar al showroom <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
        </div>
      </a>
      <a class="caso revelar" href="https://viw.ultea.space/casadelta">
        <div class="foto"><span class="envivo"><span class="punto-vivo"></span>EN VIVO</span><img src="https://viw.ultea.space/casadelta/renders/fachada-dia.webp" alt="Fachada de Casa Delta"></div>
        <div class="cuerpo">
          <div class="tipo">Casa boutique</div>
          <h2>Casa Delta</h2>
          <p>Recorre la casa antes de que exista. Galería, plantas interactivas, aéreo y recorrido 360 con la experiencia completa de habitarla.</p>
          <span class="entrar">Entrar al showroom <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
        </div>
      </a>
    </div>
  </section>

  <section class="revelar" style="text-align:center;margin-top:72px">
    <h3>Hablemos de tu proyecto</h3>
    <p style="color:rgba(238,244,244,.74);font-size:15.5px;line-height:1.7;max-width:520px;margin:0 auto 28px">Cuéntanos qué estás construyendo y vemos cómo se vería tu showroom. Directo con el fundador, sin compromiso.</p>
    <a href="https://wa.me/525568661831?text=Hola%20Ra%C3%BAl%2C%20vi%20viw%20y%20quiero%20platicar%20de%20un%20showroom%20para%20mi%20preventa." target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:10px;background:var(--neon);color:#14333a;font-family:Poppins,sans-serif;font-weight:600;font-size:15px;text-decoration:none;padding:15px 32px;border-radius:999px;box-shadow:0 10px 34px rgba(92,225,230,.30)">
      <svg viewBox="0 0 24 24" style="width:19px;height:19px;fill:#14333a"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.1z"/></svg>
      Platicar por WhatsApp
    </a>
  </section>

  <footer class="revelar">UNA TECNOLOGÍA DE <a href="https://ultea.space" style="display:inline-flex;vertical-align:middle;margin:0 4px"><img src="https://viw.ultea.space/brand/ultea-wordmark.svg" alt="ULTEA" style="height:15px;filter:brightness(0) invert(1);opacity:.92"></a> · <a href="mailto:raul@ultea.space">raul@ultea.space</a></footer>
</main>
`;
export default function SitePage(){
  useEffect(()=>{
    const io=new IntersectionObserver(es=>{es.forEach((e,i)=>{if(e.isIntersecting){setTimeout(()=>e.target.classList.add("visible"),(i%3)*110);io.unobserve(e.target)}})},{threshold:.12});
    document.querySelectorAll(".revelar").forEach(el=>io.observe(el));
    return ()=>io.disconnect();
  },[]);
  return (<div className="viw-site"><style>{CSS}</style><div dangerouslySetInnerHTML={{__html:HTML}}/></div>);
}
