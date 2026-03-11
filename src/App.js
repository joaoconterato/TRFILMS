import { useState } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, CartesianGrid, Legend
} from "recharts";

// ── BRAND ─────────────────────────────────────────────────────────────────
const B = {
  black:"#0A0A0A", dark:"#111111", card:"#141414", border:"#1E1E1E",
  green:"#C4FF00", greenDim:"#8AB500", white:"#FFFFFF",
  gray:"#666666", lightGray:"#AAAAAA",
  orange:"#FF6B00", blue:"#00A8FF", red:"#FF3333",
  purple:"#9B59B6", yellow:"#FFD700", pink:"#FF0066",
};

// ── CONSTANTS ─────────────────────────────────────────────────────────────
const TIPOS        = ["REELS","STORY","VLOG","DRONE","FOTOS"];
const STATUS_PROD  = ["Em edição","Encaminhado para editor","Em revisão interna","Finalizado internamente","Aguardando aprovação cliente"];
const STATUS_ALT   = ["Sem alteração","Alteração em execução","Alteração concluída"];
const STATUS_FIN   = ["Aprovado","Reprovado"];
const PLANOS       = ["Mensal","Trimestral","Semestral","Anual","Por projeto","Frila"];
const STATUS_CTR   = ["Ativo","Pausado","Encerrado","Em negociação"];
const STATUS_ORC   = ["Enviado","Em análise","Aprovado","Recusado","Follow-up necessário"];
const MESES        = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const DEFAULT_RESP = ["JOAO CONTERATO","JP","EDITOR FRELLA","DANI","LUIZ"];

const TIPO_COLORS = { REELS:B.green, STORY:B.blue, VLOG:B.orange, DRONE:B.purple, FOTOS:B.red };
const SP_COLORS   = { "Em edição":B.orange,"Encaminhado para editor":B.blue,"Em revisão interna":B.purple,"Finalizado internamente":B.green,"Aguardando aprovação cliente":"#FF9500" };
const SF_COLORS   = { "Aprovado":B.green,"Reprovado":B.red };
const SA_COLORS   = { "Sem alteração":B.gray,"Alteração em execução":B.orange,"Alteração concluída":B.blue };
const ORC_COLORS  = { "Enviado":B.blue,"Em análise":B.orange,"Aprovado":B.green,"Recusado":B.red,"Follow-up necessário":B.yellow };
const CTR_COLORS  = { "Ativo":B.green,"Pausado":B.orange,"Encerrado":B.red,"Em negociação":B.blue };

// ── DATE UTILS ────────────────────────────────────────────────────────────
function parseDate(str) {
  if (!str) return null;
  const [d,m,y] = str.split("/").map(Number);
  return new Date(y, m-1, d);
}

function addBusinessDays(dateStr, days) {
  if (!dateStr) return "";
  const [d,m,y] = dateStr.split("/").map(Number);
  let dt = new Date(y, m-1, d);
  let added = 0;
  while (added < days) {
    dt.setDate(dt.getDate()+1);
    if (dt.getDay()!==0 && dt.getDay()!==6) added++;
  }
  return `${String(dt.getDate()).padStart(2,"0")}/${String(dt.getMonth()+1).padStart(2,"0")}/${dt.getFullYear()}`;
}

function deadlineInfo(dataEnt, statusFin) {
  if (statusFin==="Aprovado") return { label:"Entregue ✓", color:B.green, bg:"rgba(196,255,0,0.1)" };
  const end = parseDate(dataEnt);
  if (!end) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  const diff  = Math.ceil((end - today)/(1000*60*60*24));
  if (diff < 0)  return { label:`${Math.abs(diff)}d ATRASADO`, color:B.pink,   bg:"rgba(255,0,102,0.12)", blink:true };
  if (diff === 0) return { label:"Entrega HOJE",               color:B.red,    bg:"rgba(255,51,51,0.12)" };
  if (diff <= 2)  return { label:`${diff}d restantes`,         color:B.red,    bg:"rgba(255,51,51,0.1)" };
  if (diff <= 4)  return { label:`${diff}d restantes`,         color:B.orange, bg:"rgba(255,107,0,0.1)" };
  return              { label:`${diff}d restantes`,             color:B.green,  bg:"rgba(196,255,0,0.08)" };
}

// ── UI PRIMITIVES ─────────────────────────────────────────────────────────
const cardStyle = (extra={}) => ({ background:B.card, border:`1px solid ${B.border}`, borderRadius:12, padding:20, ...extra });

function Badge({ status, colorMap }) {
  const color = colorMap?.[status] || B.gray;
  return status
    ? <span style={{ background:`${color}1A`,color,border:`1px solid ${color}44`,borderRadius:6,padding:"2px 9px",fontSize:10,fontWeight:700,whiteSpace:"nowrap" }}>{status}</span>
    : <span style={{ color:"#333" }}>—</span>;
}

function Inp({ value, onChange, placeholder, type="text", style={} }) {
  return (
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{ background:"#1A1A1A",border:`1px solid #2A2A2A`,color:B.white,borderRadius:6,padding:"7px 10px",fontSize:12,outline:"none",width:"100%",...style }}/>
  );
}

function Sel({ value, onChange, options, placeholder="— Selecione —", style={} }) {
  return (
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{ background:"#1A1A1A",border:`1px solid #2A2A2A`,color:value?B.white:B.gray,borderRadius:6,padding:"7px 10px",fontSize:12,outline:"none",cursor:"pointer",width:"100%",...style }}>
      <option value="">{placeholder}</option>
      {options.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function SecTitle({ icon, label }) {
  return <div style={{ fontSize:10,color:B.green,fontWeight:800,letterSpacing:3,textTransform:"uppercase",marginBottom:14,display:"flex",alignItems:"center",gap:6 }}>{icon} {label}</div>;
}

function FL({ label, children }) {
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:5 }}>
      <label style={{ fontSize:10,color:B.green,fontWeight:800,letterSpacing:1,textTransform:"uppercase" }}>{label}</label>
      {children}
    </div>
  );
}

function G2({ children, full=false }) {
  return <div style={{ display:"grid",gridTemplateColumns:full?"1fr":"1fr 1fr",gap:12 }}>{children}</div>;
}

function KpiCard({ icon, label, value, sub, color }) {
  return (
    <div style={{ ...cardStyle(),flex:1,minWidth:130,position:"relative",overflow:"hidden" }}>
      <div style={{ position:"absolute",top:0,right:0,width:70,height:70,background:`${color}0D`,borderRadius:"0 0 0 70px" }}/>
      <div style={{ fontSize:20,marginBottom:6 }}>{icon}</div>
      <div style={{ fontSize:34,fontWeight:900,color,fontFamily:"'Barlow Condensed',sans-serif",lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:11,fontWeight:700,color:B.white,marginTop:5,letterSpacing:1,textTransform:"uppercase" }}>{label}</div>
      {sub && <div style={{ fontSize:10,color:B.gray,marginTop:2 }}>{sub}</div>}
    </div>
  );
}

function Modal({ title, sub, onClose, onSave, saveLabel="SALVAR", children }) {
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.9)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",padding:16 }}>
      <div style={{ background:"#111",border:`1px solid #252525`,borderRadius:16,padding:28,width:"100%",maxWidth:640,maxHeight:"92vh",overflowY:"auto" }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22 }}>
          <div>
            <div style={{ fontSize:10,color:B.green,fontWeight:800,letterSpacing:2,textTransform:"uppercase" }}>🎬 TR Films</div>
            <div style={{ fontSize:20,fontWeight:900,color:B.white,fontFamily:"'Barlow Condensed',sans-serif" }}>{title}</div>
            {sub && <div style={{ fontSize:11,color:B.gray,marginTop:2 }}>{sub}</div>}
          </div>
          <button onClick={onClose} style={{ background:"#1E1E1E",color:B.gray,border:"none",borderRadius:8,padding:"7px 13px",cursor:"pointer",fontSize:14 }}>✕</button>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:12 }}>{children}</div>
        <div style={{ display:"flex",gap:10,marginTop:22 }}>
          <button onClick={onSave} style={{ flex:1,background:B.green,color:B.black,border:"none",borderRadius:8,padding:"12px",fontSize:13,fontWeight:900,cursor:"pointer",letterSpacing:1,textTransform:"uppercase" }}>{saveLabel}</button>
          <button onClick={onClose} style={{ background:"#1A1A1A",color:B.gray,border:`1px solid #2A2A2A`,borderRadius:8,padding:"12px 20px",fontSize:12,cursor:"pointer" }}>CANCELAR</button>
        </div>
      </div>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────
function Dashboard({ prods }) {
  const totalCap   = prods.length;
  const totalVid   = prods.reduce((a,p)=>a+(Number(p.qtd)||0),0);
  const vidEmEd    = prods.filter(p=>["Em edição","Encaminhado para editor","Em revisão interna"].includes(p.statusProd)).reduce((a,p)=>a+(Number(p.qtd)||0),0);
  const vidAgCli   = prods.filter(p=>p.statusProd==="Aguardando aprovação cliente").reduce((a,p)=>a+(Number(p.qtd)||0),0);
  const vidAprov   = prods.filter(p=>p.statusFin==="Aprovado").reduce((a,p)=>a+(Number(p.qtd)||0),0);
  const vidReprov  = prods.filter(p=>p.statusFin==="Reprovado").reduce((a,p)=>a+(Number(p.qtd)||0),0);

  const tipoData   = TIPOS.map(t=>({ name:t, value:prods.filter(p=>p.tipo===t).reduce((a,p)=>a+(Number(p.qtd)||0),0) })).filter(d=>d.value>0);
  const respData   = DEFAULT_RESP.map(r=>({ name:r.split(" ")[0], total:prods.filter(p=>p.resp===r).length, aprovados:prods.filter(p=>p.resp===r&&p.statusFin==="Aprovado").length })).filter(d=>d.total>0);
  const monthly    = MESES.map((label,i)=>({ mes:label, captacoes:prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===i+1).length, aprovados:prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===i+1&&p.statusFin==="Aprovado").length }));
  const topClients = Object.entries(prods.reduce((acc,p)=>{ acc[p.cliente]=(acc[p.cliente]||0)+(Number(p.qtd)||0); return acc; },{})).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const maxTop     = topClients[0]?.[1]||1;

  if (!prods.length) return (
    <div style={{ display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:80,gap:16 }}>
      <div style={{ fontSize:48 }}>🎬</div>
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif",fontSize:24,fontWeight:900,color:B.white,letterSpacing:2 }}>NENHUMA PRODUÇÃO AINDA</div>
      <div style={{ fontSize:13,color:B.gray,textAlign:"center" }}>Acesse a aba <strong style={{ color:B.green }}>Produções</strong> e adicione sua primeira captação.</div>
    </div>
  );

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
      {/* KPIs */}
      <div style={{ display:"flex",gap:12,flexWrap:"wrap" }}>
        <KpiCard icon="🎬" label="Total Captados"   value={totalCap}  sub="captações na base"       color={B.green}  />
        <KpiCard icon="🎥" label="Total de Vídeos"  value={totalVid}  sub="unidades produzidas"      color={B.blue}   />
        <KpiCard icon="✂️" label="Vídeos Em Edição" value={vidEmEd}   sub="em produção agora"        color={B.orange} />
        <KpiCard icon="⏳" label="Aguard. Cliente"  value={vidAgCli}  sub="aguardando feedback"      color="#FF9500"  />
        <KpiCard icon="✅" label="Vídeos Aprovados" value={vidAprov}  sub="finalizados e entregues"  color={B.green}  />
        <KpiCard icon="❌" label="Vídeos Reprovados"value={vidReprov} sub="precisam de revisão"      color={B.red}    />
      </div>

      {/* Charts row */}
      <div style={{ display:"flex",gap:16,flexWrap:"wrap" }}>
        {/* Tipo */}
        <div style={{ ...cardStyle(),flex:1,minWidth:220 }}>
          <SecTitle icon="🎞️" label="Vídeos por Tipo"/>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={tipoData} cx="50%" cy="50%" innerRadius={42} outerRadius={68} dataKey="value" paddingAngle={3}>
                {tipoData.map(e=><Cell key={e.name} fill={TIPO_COLORS[e.name]||B.gray}/>)}
              </Pie>
              <Tooltip contentStyle={{ background:"#1A1A1A",border:`1px solid #333`,borderRadius:8,color:B.white,fontSize:11 }}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center" }}>
            {tipoData.map(d=><span key={d.name} style={{ fontSize:10,color:TIPO_COLORS[d.name],fontWeight:700 }}>● {d.name}: {d.value}</span>)}
          </div>
        </div>

        {/* Responsável */}
        <div style={{ ...cardStyle(),flex:2,minWidth:260 }}>
          <SecTitle icon="👥" label="Por Responsável"/>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={respData} barGap={4}>
              <XAxis dataKey="name" tick={{ fill:B.gray,fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:B.gray,fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:"#1A1A1A",border:`1px solid #333`,borderRadius:8,color:B.white,fontSize:11 }}/>
              <Bar dataKey="total"    fill="#2A2A2A" radius={[4,4,0,0]} name="Total"/>
              <Bar dataKey="aprovados" fill={B.green} radius={[4,4,0,0]} name="Aprovados"/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Mensal */}
        <div style={{ ...cardStyle(),flex:2,minWidth:260 }}>
          <SecTitle icon="📈" label="Captações Mensais"/>
          <ResponsiveContainer width="100%" height={170}>
            <LineChart data={monthly}>
              <XAxis dataKey="mes" tick={{ fill:B.gray,fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:B.gray,fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:"#1A1A1A",border:`1px solid #333`,borderRadius:8,color:B.white,fontSize:11 }}/>
              <Line type="monotone" dataKey="captacoes" stroke={B.green} strokeWidth={2.5} dot={{ fill:B.green,r:4 }} name="Captações"/>
              <Line type="monotone" dataKey="aprovados" stroke={B.blue}  strokeWidth={2}   dot={{ fill:B.blue, r:3 }} name="Aprovados"/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pipeline */}
      <div style={cardStyle()}>
        <SecTitle icon="🔄" label="Pipeline de Status"/>
        <div style={{ display:"flex",gap:10,flexWrap:"wrap" }}>
          {STATUS_PROD.map(s=>{
            const cnt   = prods.filter(p=>p.statusProd===s).length;
            const color = SP_COLORS[s]||B.gray;
            return (
              <div key={s} style={{ flex:1,minWidth:100,background:"#1A1A1A",borderRadius:8,padding:"12px 14px",borderLeft:`3px solid ${color}` }}>
                <div style={{ fontSize:24,fontWeight:900,color:B.white,fontFamily:"'Barlow Condensed',sans-serif" }}>{cnt}</div>
                <div style={{ fontSize:10,color:B.gray,marginTop:2 }}>{s}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ranking clientes */}
      <div style={cardStyle()}>
        <SecTitle icon="🏆" label="Ranking de Clientes"/>
        {topClients.map(([cli,qtd],i)=>(
          <div key={cli} style={{ display:"flex",alignItems:"center",gap:12,marginBottom:10 }}>
            <div style={{ width:24,height:24,borderRadius:"50%",background:i===0?B.green:"#1E1E1E",color:i===0?B.black:B.gray,fontSize:11,fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center" }}>{i+1}</div>
            <div style={{ flex:1,fontSize:12,color:B.white,fontWeight:600 }}>{cli}</div>
            <div style={{ width:`${(qtd/maxTop)*180}px`,height:5,background:`linear-gradient(90deg,${B.green},${B.greenDim})`,borderRadius:3 }}/>
            <div style={{ fontSize:13,fontWeight:800,color:B.green,minWidth:24,textAlign:"right" }}>{qtd}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PRODUÇÕES ─────────────────────────────────────────────────────────────
function Producoes({ prods, setProds, responsaveis }) {
  const [search,  setSearch]  = useState("");
  const [fStatus, setFStatus] = useState("");
  const [fResp,   setFResp]   = useState("");
  const [show,    setShow]    = useState(false);
  const [form,    setForm]    = useState({});

  const blankForm = () => ({
    cliente:"", qtd:"", dataCap:"", tipo:"REELS", dataEnt:"",
    tempo:"", resp:responsaveis[0]||"", statusProd:"Em edição",
    statusAlt:"Sem alteração", statusFin:"", briefing:"", link:""
  });

  const handleCap = v => setForm(f=>({ ...f, dataCap:v, dataEnt: f.dataEnt || addBusinessDays(v,7) }));

  const save = () => {
    if (!form.cliente) return;
    if (form.id) setProds(ps=>ps.map(p=>p.id===form.id?{...form,qtd:Number(form.qtd)||0}:p));
    else         setProds(ps=>[...ps,{...form,id:Date.now(),qtd:Number(form.qtd)||0}]);
    setShow(false);
  };

  const filtered = prods.filter(p=>
    (!search  || p.cliente.toLowerCase().includes(search.toLowerCase())) &&
    (!fStatus || p.statusProd===fStatus) &&
    (!fResp   || p.resp===fResp)
  );

  const ff=(label,key,type="text",opts=null)=>(
    <FL label={label}>
      {opts ? <Sel value={form[key]||""} onChange={v=>setForm(f=>({...f,[key]:v}))} options={opts}/>
            : <Inp value={form[key]||""} onChange={v=>{ if(key==="dataCap") handleCap(v); else setForm(f=>({...f,[key]:v})); }} type={type}/>}
    </FL>
  );

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
      {/* ─ Filtros (sem botão duplicado) */}
      <div style={{ display:"flex",gap:10,flexWrap:"wrap",alignItems:"center" }}>
        <Inp value={search} onChange={setSearch} placeholder="🔍  Buscar cliente..." style={{ flex:2,minWidth:180 }}/>
        <Sel value={fStatus} onChange={setFStatus} options={STATUS_PROD} placeholder="Status de produção" style={{ flex:1,minWidth:170 }}/>
        <Sel value={fResp}   onChange={setFResp}   options={responsaveis} placeholder="Responsável"       style={{ flex:1,minWidth:150 }}/>
        <button onClick={()=>{setForm(blankForm());setShow(true);}}
          style={{ background:B.green,color:B.black,border:"none",borderRadius:8,padding:"8px 18px",fontSize:12,fontWeight:900,cursor:"pointer",letterSpacing:1,textTransform:"uppercase",whiteSpace:"nowrap" }}>
          + Nova Captação
        </button>
      </div>

      {/* ─ Legenda prazo */}
      <div style={{ display:"flex",gap:14,flexWrap:"wrap",padding:"6px 0" }}>
        {[["🟢",B.green,"Saudável (5+ dias)"],["🟡",B.orange,"Pré-alerta (3-4 dias)"],["🔴",B.red,"Urgente (0-2 dias)"],["🚨",B.pink,"ATRASADO"]].map(([e,c,t])=>(
          <span key={t} style={{ fontSize:10,color:c,fontWeight:600 }}>{e} {t}</span>
        ))}
      </div>

      {/* ─ Tabela */}
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:11 }}>
          <thead>
            <tr style={{ borderBottom:`1px solid #1E1E1E` }}>
              {["Cliente","Qtd","Data Cap.","Tipo","Entrega","⚡ Prazo","Resp.","Status Produção","Alteração","Finalização","Ações"].map(h=>(
                <th key={h} style={{ padding:"10px 12px",textAlign:"left",color:B.green,fontWeight:800,fontSize:10,textTransform:"uppercase",letterSpacing:1,whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p,i)=>{
              const dl = deadlineInfo(p.dataEnt, p.statusFin);
              return (
                <tr key={p.id} style={{ background:i%2===0?"#0D0D0D":"#111",borderBottom:`1px solid #181818` }}>
                  <td style={{ padding:"10px 12px",color:B.white,fontWeight:600,maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{p.cliente}</td>
                  <td style={{ padding:"10px 12px",color:B.green,fontWeight:800,textAlign:"center" }}>{p.qtd}</td>
                  <td style={{ padding:"10px 12px",color:B.lightGray,whiteSpace:"nowrap" }}>{p.dataCap}</td>
                  <td style={{ padding:"10px 12px" }}><span style={{ color:TIPO_COLORS[p.tipo]||B.gray,fontWeight:700,fontSize:10 }}>{p.tipo}</span></td>
                  <td style={{ padding:"10px 12px",color:B.lightGray,whiteSpace:"nowrap" }}>{p.dataEnt}</td>
                  <td style={{ padding:"10px 12px" }}>
                    {dl && (
                      <span style={{ background:dl.bg,color:dl.color,border:`1px solid ${dl.color}44`,borderRadius:6,padding:"3px 8px",fontSize:10,fontWeight:700,whiteSpace:"nowrap",
                        animation:dl.blink?"pulse 1.5s infinite":undefined }}>
                        {dl.label}
                      </span>
                    )}
                  </td>
                  <td style={{ padding:"10px 12px",color:B.gray,fontSize:10,whiteSpace:"nowrap" }}>{p.resp?.split(" ")[0]}</td>
                  <td style={{ padding:"10px 12px" }}><Badge status={p.statusProd} colorMap={SP_COLORS}/></td>
                  <td style={{ padding:"10px 12px" }}><Badge status={p.statusAlt}  colorMap={SA_COLORS}/></td>
                  <td style={{ padding:"10px 12px" }}><Badge status={p.statusFin}  colorMap={SF_COLORS}/></td>
                  <td style={{ padding:"10px 12px",whiteSpace:"nowrap" }}>
                    <button onClick={()=>{setForm({...p});setShow(true);}} style={{ background:"#1A1A1A",color:B.green,border:`1px solid #2A2A2A`,borderRadius:4,padding:"3px 8px",fontSize:11,cursor:"pointer",marginRight:4 }}>✏️</button>
                    <button onClick={()=>setProds(ps=>ps.filter(x=>x.id!==p.id))} style={{ background:"#1A1A1A",color:B.red,border:`1px solid #2A2A2A`,borderRadius:4,padding:"3px 8px",fontSize:11,cursor:"pointer" }}>🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length===0&&<div style={{ textAlign:"center",padding:40,color:B.gray }}>Nenhum resultado encontrado.</div>}
      </div>
      <div style={{ fontSize:11,color:B.gray }}>{filtered.length} de {prods.length} registros</div>

      {show && (
        <Modal title={form.id?"Editar Captação":"Nova Captação"} onClose={()=>setShow(false)} onSave={save} saveLabel={form.id?"SALVAR ALTERAÇÕES":"ADICIONAR"}>
          <FL label="Nome do Cliente"><Inp value={form.cliente||""} onChange={v=>setForm(f=>({...f,cliente:v}))}/></FL>
          <G2>
            {ff("Qtd de Vídeos","qtd","number")}
            {ff("Tipo de Conteúdo","tipo","text",TIPOS)}
            <FL label="Data da Captação"><Inp value={form.dataCap||""} onChange={handleCap} placeholder="DD/MM/AAAA"/></FL>
            <FL label="Data de Entrega (auto: 7 dias úteis)"><Inp value={form.dataEnt||""} onChange={v=>setForm(f=>({...f,dataEnt:v}))} placeholder="DD/MM/AAAA"/></FL>
            {ff("Tempo de Gravação","tempo")}
            {ff("Responsável","resp","text",responsaveis)}
            {ff("Status de Produção","statusProd","text",STATUS_PROD)}
            {ff("Status de Alteração","statusAlt","text",STATUS_ALT)}
            {ff("Finalização","statusFin","text",STATUS_FIN)}
          </G2>
          <FL label="Briefing / Observações"><Inp value={form.briefing||""} onChange={v=>setForm(f=>({...f,briefing:v}))}/></FL>
          <FL label="Link do Conteúdo"><Inp value={form.link||""} onChange={v=>setForm(f=>({...f,link:v}))}/></FL>
        </Modal>
      )}
    </div>
  );
}

// ── CONTRATOS ─────────────────────────────────────────────────────────────
const initialContratos = [
  { id:1,cliente:"Solidus Smart",plano:"Mensal",videosContratados:8,inicioContrato:"01/01/2026",fimContrato:"30/06/2026",valor:"1800",responsavel:"JOAO CONTERATO",status:"Ativo",obs:"Plano intermediário",tipo:"Recorrente" },
  { id:2,cliente:"Camilo Auto Center",plano:"Mensal",videosContratados:5,inicioContrato:"01/01/2026",fimContrato:"30/06/2026",valor:"1200",responsavel:"JOAO CONTERATO",status:"Ativo",obs:"",tipo:"Recorrente" },
  { id:3,cliente:"Pop Move",plano:"Mensal",videosContratados:6,inicioContrato:"01/12/2025",fimContrato:"30/05/2026",valor:"1200",responsavel:"JOAO CONTERATO",status:"Ativo",obs:"",tipo:"Recorrente" },
  { id:4,cliente:"Garagem Estetical Premium",plano:"Por projeto",videosContratados:4,inicioContrato:"01/01/2026",fimContrato:"31/03/2026",valor:"2500",responsavel:"JP",status:"Ativo",obs:"Veículos premium",tipo:"Recorrente" },
];

function Contratos({ contratos, setContratos, prods }) {
  const [show, setShow]     = useState(false);
  const [form, setForm]     = useState({});
  const [mes,  setMes]      = useState(new Date().getMonth());

  const totalMRR    = contratos.filter(c=>c.status==="Ativo"&&c.tipo==="Recorrente").reduce((a,c)=>a+(Number(c.valor)||0),0);
  const totalVidCtr = contratos.filter(c=>c.status==="Ativo"&&c.tipo==="Recorrente").reduce((a,c)=>a+(Number(c.videosContratados)||0),0);
  const ativos      = contratos.filter(c=>c.status==="Ativo").length;
  const frilasMes   = contratos.filter(c=>c.tipo==="Frila"&&c.inicioContrato&&parseInt(c.inicioContrato.split("/")[1])-1===mes).length;

  const getDaysLeft = fim => {
    const end=parseDate(fim); if(!end) return null;
    const today=new Date(); today.setHours(0,0,0,0);
    return Math.ceil((end-today)/(1000*60*60*24));
  };

  const save = () => {
    if (!form.cliente) return;
    const entry = {...form, videosContratados:Number(form.videosContratados)||0};
    if (form.id) setContratos(cs=>cs.map(c=>c.id===form.id?entry:c));
    else         setContratos(cs=>[...cs,{...entry,id:Date.now()}]);
    setShow(false);
  };

  const ff=(label,key,type="text",opts=null)=>(
    <FL label={label}>
      {opts?<Sel value={form[key]||""} onChange={v=>setForm(f=>({...f,[key]:v}))} options={opts}/>
           :<Inp value={form[key]||""} onChange={v=>setForm(f=>({...f,[key]:v}))} type={type}/>}
    </FL>
  );

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
      {/* KPIs */}
      <div style={{ display:"flex",gap:12,flexWrap:"wrap" }}>
        <KpiCard icon="📋" label="Contratos Ativos"       value={ativos}                                         color={B.green}  />
        <KpiCard icon="💰" label="MRR"                    value={`R$ ${totalMRR.toLocaleString("pt-BR")}`}        color={B.blue}   />
        <KpiCard icon="🎥" label="Vídeos/Mês Contratados" value={totalVidCtr}                                    color={B.orange} />
        <KpiCard icon="🤝" label={`Frilas — ${MESES[mes]}`} value={frilasMes} sub="captações frila no mês"       color={B.purple} />
      </div>

      {/* Filtro mês */}
      <div style={{ display:"flex",alignItems:"center",gap:12,flexWrap:"wrap" }}>
        <span style={{ fontSize:11,color:B.gray,fontWeight:600 }}>📅 Execução do mês:</span>
        <div style={{ display:"flex",gap:4,flexWrap:"wrap" }}>
          {MESES.map((m,i)=>(
            <button key={m} onClick={()=>setMes(i)}
              style={{ background:mes===i?B.green:"#1A1A1A",color:mes===i?B.black:B.gray,border:`1px solid ${mes===i?B.green:"#2A2A2A"}`,borderRadius:6,padding:"4px 10px",fontSize:11,fontWeight:700,cursor:"pointer" }}>
              {m}
            </button>
          ))}
        </div>
        <button onClick={()=>{setForm({tipo:"Recorrente",plano:"Mensal",status:"Ativo",responsavel:"JOAO CONTERATO"});setShow(true);}}
          style={{ marginLeft:"auto",background:B.green,color:B.black,border:"none",borderRadius:8,padding:"8px 18px",fontSize:12,fontWeight:900,cursor:"pointer",whiteSpace:"nowrap" }}>
          + Novo Contrato
        </button>
      </div>

      {/* Cards */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:14 }}>
        {contratos.map(c=>{
          const days   = getDaysLeft(c.fimContrato);
          const dColor = days===null?B.gray:days<0?B.pink:days<30?B.orange:B.green;
          const sColor = CTR_COLORS[c.status]||B.gray;
          const isFrila= c.tipo==="Frila";

          // Execução só do mês selecionado (não acumulado)
          const vidMes = prods.filter(p=>p.cliente===c.cliente&&p.dataCap&&parseInt(p.dataCap.split("/")[1])-1===mes).reduce((a,p)=>a+(Number(p.qtd)||0),0);
          const pct    = c.videosContratados>0 ? Math.min((vidMes/c.videosContratados)*100,100) : 0;
          const pctColor = pct>=100?B.green:pct>=60?B.orange:B.blue;

          return (
            <div key={c.id} style={{ ...cardStyle(),borderLeft:`3px solid ${isFrila?B.purple:sColor}` }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12 }}>
                <div>
                  <div style={{ fontSize:15,fontWeight:900,color:B.white,fontFamily:"'Barlow Condensed',sans-serif" }}>{c.cliente}</div>
                  <div style={{ fontSize:10,color:B.gray,marginTop:2 }}>{c.plano} {isFrila?"🤝 FRILA":""} · {c.responsavel?.split(" ")[0]}</div>
                </div>
                <span style={{ background:`${sColor}1A`,color:sColor,border:`1px solid ${sColor}44`,borderRadius:6,padding:"3px 8px",fontSize:10,fontWeight:700 }}>{c.status}</span>
              </div>

              <div style={{ display:"flex",gap:16,marginBottom:14,flexWrap:"wrap" }}>
                {!isFrila&&<div><div style={{ fontSize:22,fontWeight:900,color:B.green,fontFamily:"'Barlow Condensed',sans-serif" }}>{c.videosContratados}</div><div style={{ fontSize:9,color:B.gray,textTransform:"uppercase",letterSpacing:1 }}>Vídeos/mês</div></div>}
                <div><div style={{ fontSize:22,fontWeight:900,color:B.blue,fontFamily:"'Barlow Condensed',sans-serif" }}>R$ {Number(c.valor||0).toLocaleString("pt-BR")}</div><div style={{ fontSize:9,color:B.gray,textTransform:"uppercase",letterSpacing:1 }}>{isFrila?"Valor proj.":"Valor/mês"}</div></div>
                <div><div style={{ fontSize:22,fontWeight:900,color:dColor,fontFamily:"'Barlow Condensed',sans-serif" }}>{days===null?"—":days<0?"Vencido":`${days}d`}</div><div style={{ fontSize:9,color:B.gray,textTransform:"uppercase",letterSpacing:1 }}>Prazo</div></div>
              </div>

              {/* Barra execução do MÊS selecionado */}
              {!isFrila&&(
                <div style={{ marginBottom:12 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                    <span style={{ fontSize:10,color:B.gray }}>{MESES[mes]} — execução do mês</span>
                    <span style={{ fontSize:10,color:pctColor,fontWeight:700 }}>{vidMes} / {c.videosContratados} vídeos</span>
                  </div>
                  <div style={{ height:6,background:"#1E1E1E",borderRadius:4,overflow:"hidden" }}>
                    <div style={{ width:`${pct}%`,height:"100%",background:`linear-gradient(90deg,${pctColor},${pctColor}AA)`,borderRadius:4,transition:"width 0.4s" }}/>
                  </div>
                  {pct>=100&&<div style={{ fontSize:10,color:B.green,fontWeight:700,marginTop:4 }}>✅ Meta atingida em {MESES[mes]}!</div>}
                </div>
              )}

              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:10 }}>
                <span style={{ fontSize:10,color:B.gray }}>Início: <span style={{ color:B.lightGray }}>{c.inicioContrato}</span></span>
                <span style={{ fontSize:10,color:B.gray }}>Fim: <span style={{ color:days!==null&&days<30?dColor:B.lightGray }}>{c.fimContrato}</span></span>
              </div>
              {c.obs&&<div style={{ fontSize:10,color:B.gray,fontStyle:"italic",borderTop:`1px solid #1E1E1E`,paddingTop:8,marginBottom:8 }}>{c.obs}</div>}

              <div style={{ display:"flex",gap:6 }}>
                <button onClick={()=>{setForm({...c});setShow(true);}} style={{ flex:1,background:"#1A1A1A",color:B.green,border:`1px solid #2A2A2A`,borderRadius:6,padding:"6px",fontSize:11,cursor:"pointer",fontWeight:700 }}>✏️ Editar</button>
                <button onClick={()=>setContratos(cs=>cs.filter(x=>x.id!==c.id))} style={{ background:"#1A1A1A",color:B.red,border:`1px solid #2A2A2A`,borderRadius:6,padding:"6px 10px",fontSize:11,cursor:"pointer" }}>🗑️</button>
              </div>
            </div>
          );
        })}
      </div>

      {show&&(
        <Modal title={form.id?"Editar Contrato":"Novo Contrato"} onClose={()=>setShow(false)} onSave={save} saveLabel={form.id?"SALVAR":"ADICIONAR"}>
          <FL label="Nome do Cliente"><Inp value={form.cliente||""} onChange={v=>setForm(f=>({...f,cliente:v}))}/></FL>
          <G2>
            {ff("Tipo","tipo","text",["Recorrente","Frila"])}
            {ff("Plano","plano","text",PLANOS)}
            {ff("Status","status","text",STATUS_CTR)}
            {ff("Vídeos Contratados/Mês","videosContratados","number")}
            {ff("Valor (R$)","valor","number")}
            {ff("Início do Contrato","inicioContrato")}
            {ff("Fim do Contrato","fimContrato")}
            {ff("Responsável","responsavel")}
          </G2>
          <FL label="Observações"><Inp value={form.obs||""} onChange={v=>setForm(f=>({...f,obs:v}))}/></FL>
        </Modal>
      )}
    </div>
  );
}

// ── ORÇAMENTOS ────────────────────────────────────────────────────────────
function Orcamentos({ orcamentos, setOrcamentos }) {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({});
  const today = new Date(); today.setHours(0,0,0,0);

  const getDias = data => {
    const d=parseDate(data); if(!d) return null;
    return Math.ceil((today-d)/(1000*60*60*24));
  };

  const totalEnv  = orcamentos.reduce((a,o)=>a+(Number(o.valor)||0),0);
  const totalApv  = orcamentos.filter(o=>o.status==="Aprovado").reduce((a,o)=>a+(Number(o.valor)||0),0);
  const pendentes = orcamentos.filter(o=>["Enviado","Em análise"].includes(o.status)).length;
  const needFU    = orcamentos.filter(o=>{ const d=getDias(o.dataEnvio); return d!==null&&d>=Number(o.diasAnalise||7)&&["Enviado","Em análise"].includes(o.status); }).length;

  const taxaFech  = orcamentos.length>0 ? Math.round((orcamentos.filter(o=>o.status==="Aprovado").length/orcamentos.length)*100) : 0;

  const save=()=>{
    if(!form.cliente) return;
    if(form.id) setOrcamentos(os=>os.map(o=>o.id===form.id?{...form}:o));
    else        setOrcamentos(os=>[...os,{...form,id:Date.now()}]);
    setShow(false);
  };

  const ff=(label,key,type="text",opts=null)=>(
    <FL label={label}>
      {opts?<Sel value={form[key]||""} onChange={v=>setForm(f=>({...f,[key]:v}))} options={opts}/>
           :<Inp value={form[key]||""} onChange={v=>setForm(f=>({...f,[key]:v}))} type={type}/>}
    </FL>
  );

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
      {/* KPIs */}
      <div style={{ display:"flex",gap:12,flexWrap:"wrap" }}>
        <KpiCard icon="📤" label="Orçamentos Enviados"  value={orcamentos.length}                        color={B.blue}   />
        <KpiCard icon="💰" label="Valor Total Enviado"  value={`R$ ${totalEnv.toLocaleString("pt-BR")}`} color={B.green}  />
        <KpiCard icon="✅" label="Valor Aprovado"       value={`R$ ${totalApv.toLocaleString("pt-BR")}`} color={B.green}  />
        <KpiCard icon="⏳" label="Pendentes"            value={pendentes}                                color={B.orange} />
        <KpiCard icon="📞" label="Precisa Follow-up"    value={needFU} sub={needFU>0?"Ligar agora!":"Em dia"} color={needFU>0?B.red:B.gray}/>
        <KpiCard icon="📊" label="Taxa Fechamento"      value={`${taxaFech}%`}                           color={taxaFech>=50?B.green:B.orange}/>
      </div>

      <div style={{ display:"flex",justifyContent:"flex-end" }}>
        <button onClick={()=>{setForm({diasAnalise:"7",status:"Enviado"});setShow(true);}}
          style={{ background:B.green,color:B.black,border:"none",borderRadius:8,padding:"8px 18px",fontSize:12,fontWeight:900,cursor:"pointer" }}>
          + Novo Orçamento
        </button>
      </div>

      {/* Tabela */}
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:11 }}>
          <thead>
            <tr style={{ borderBottom:`1px solid #1E1E1E` }}>
              {["Cliente","Serviço","Valor","Envio","Prazo Análise","Dias Decorridos","Status","Follow-up","Ações"].map(h=>(
                <th key={h} style={{ padding:"10px 12px",textAlign:"left",color:B.green,fontWeight:800,fontSize:10,textTransform:"uppercase",letterSpacing:1,whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orcamentos.map((o,i)=>{
              const decorrido = getDias(o.dataEnvio);
              const prazo     = Number(o.diasAnalise)||7;
              const fu        = decorrido!==null&&decorrido>=prazo&&["Enviado","Em análise"].includes(o.status);
              const pct       = decorrido!==null?Math.min((decorrido/prazo)*100,100):0;
              const pctColor  = pct>=100?B.red:pct>=70?B.orange:B.blue;
              return (
                <tr key={o.id} style={{ background:i%2===0?"#0D0D0D":"#111",borderBottom:`1px solid #181818` }}>
                  <td style={{ padding:"10px 12px",color:B.white,fontWeight:600 }}>{o.cliente}</td>
                  <td style={{ padding:"10px 12px",color:B.lightGray,maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{o.servico||"—"}</td>
                  <td style={{ padding:"10px 12px",color:B.green,fontWeight:800 }}>R$ {Number(o.valor||0).toLocaleString("pt-BR")}</td>
                  <td style={{ padding:"10px 12px",color:B.lightGray,whiteSpace:"nowrap" }}>{o.dataEnvio||"—"}</td>
                  <td style={{ padding:"10px 12px",textAlign:"center",color:B.lightGray }}>{prazo}d</td>
                  <td style={{ padding:"10px 12px",minWidth:130 }}>
                    {decorrido!==null&&(
                      <>
                        <div style={{ display:"flex",justifyContent:"space-between",marginBottom:3 }}>
                          <span style={{ fontSize:10,color:pctColor,fontWeight:600 }}>{decorrido}d / {prazo}d</span>
                        </div>
                        <div style={{ height:4,background:"#1E1E1E",borderRadius:3,overflow:"hidden" }}>
                          <div style={{ width:`${pct}%`,height:"100%",background:pctColor,borderRadius:3 }}/>
                        </div>
                      </>
                    )}
                  </td>
                  <td style={{ padding:"10px 12px" }}><Badge status={o.status} colorMap={ORC_COLORS}/></td>
                  <td style={{ padding:"10px 12px" }}>
                    {fu
                      ? <span style={{ background:"rgba(255,51,51,0.15)",color:B.red,border:`1px solid ${B.red}44`,borderRadius:6,padding:"3px 8px",fontSize:10,fontWeight:700 }}>📞 Ligar agora!</span>
                      : <span style={{ color:"#333",fontSize:10 }}>—</span>}
                  </td>
                  <td style={{ padding:"10px 12px",whiteSpace:"nowrap" }}>
                    <button onClick={()=>{setForm({...o});setShow(true);}} style={{ background:"#1A1A1A",color:B.green,border:`1px solid #2A2A2A`,borderRadius:4,padding:"3px 8px",fontSize:11,cursor:"pointer",marginRight:4 }}>✏️</button>
                    <button onClick={()=>setOrcamentos(os=>os.filter(x=>x.id!==o.id))} style={{ background:"#1A1A1A",color:B.red,border:`1px solid #2A2A2A`,borderRadius:4,padding:"3px 8px",fontSize:11,cursor:"pointer" }}>🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {orcamentos.length===0&&<div style={{ textAlign:"center",padding:40,color:B.gray }}>Nenhum orçamento cadastrado. Clique em <strong style={{ color:B.green }}>+ Novo Orçamento</strong> para começar.</div>}
      </div>

      {show&&(
        <Modal title={form.id?"Editar Orçamento":"Novo Orçamento"} onClose={()=>setShow(false)} onSave={save} saveLabel={form.id?"SALVAR":"ADICIONAR"}>
          <FL label="Nome do Cliente"><Inp value={form.cliente||""} onChange={v=>setForm(f=>({...f,cliente:v}))}/></FL>
          <G2>
            {ff("Serviço / Descrição","servico")}
            {ff("Valor (R$)","valor","number")}
            {ff("Data de Envio","dataEnvio","text")}
            {ff("Prazo de Análise (dias)","diasAnalise","number")}
            {ff("Status","status","text",STATUS_ORC)}
            {ff("Contato / WhatsApp","contato")}
          </G2>
          <FL label="Observações"><Inp value={form.obs||""} onChange={v=>setForm(f=>({...f,obs:v}))}/></FL>
        </Modal>
      )}
    </div>
  );
}

// ── CLIENTES ──────────────────────────────────────────────────────────────
function Clientes({ prods }) {
  const clientes = [...new Set(prods.map(p=>p.cliente))].sort();
  return (
    <div style={{ overflowX:"auto" }}>
      <table style={{ width:"100%",borderCollapse:"collapse",fontSize:11 }}>
        <thead>
          <tr style={{ borderBottom:`1px solid #1E1E1E` }}>
            <th style={{ padding:"10px 14px",textAlign:"left",color:B.green,fontWeight:800,fontSize:10,textTransform:"uppercase",letterSpacing:1,position:"sticky",left:0,background:B.dark,whiteSpace:"nowrap" }}>Cliente</th>
            {MESES.map(m=><th key={m} style={{ padding:"10px 10px",color:B.green,fontWeight:800,fontSize:10,textTransform:"uppercase",textAlign:"center",whiteSpace:"nowrap" }}>{m}</th>)}
            <th style={{ padding:"10px 14px",color:B.green,fontWeight:800,fontSize:10,textTransform:"uppercase",textAlign:"center" }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {clientes.length===0&&(
            <tr><td colSpan={14} style={{ textAlign:"center",padding:40,color:B.gray }}>Nenhum cliente ainda. Adicione captações primeiro.</td></tr>
          )}
          {clientes.map((cli,i)=>{
            const cp    = prods.filter(p=>p.cliente===cli);
            const total = cp.reduce((a,p)=>a+(Number(p.qtd)||0),0);
            const byM   = Array.from({length:12},(_,mi)=>cp.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===mi+1).reduce((a,p)=>a+(Number(p.qtd)||0),0));
            return (
              <tr key={cli} style={{ background:i%2===0?"#0D0D0D":"#111",borderBottom:`1px solid #181818` }}>
                <td style={{ padding:"10px 14px",color:B.white,fontWeight:600,position:"sticky",left:0,background:i%2===0?"#0D0D0D":"#111",maxWidth:200,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{cli}</td>
                {byM.map((v,mi)=>(
                  <td key={mi} style={{ padding:"10px 10px",textAlign:"center",color:v>0?B.green:"#2A2A2A",fontWeight:v>0?700:400 }}>{v>0?v:"—"}</td>
                ))}
                <td style={{ padding:"10px 14px",textAlign:"center",color:B.green,fontWeight:900,fontSize:13 }}>{total}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── PRODUÇÃO MENSAL ───────────────────────────────────────────────────────
function ProducaoMensal({ prods }) {
  const chartData = MESES.map((label,i)=>{
    const m=i+1;
    return {
      mes:label,
      captacoes: prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===m).length,
      videos:    prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===m).reduce((a,p)=>a+(Number(p.qtd)||0),0),
      aprovados: prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===m&&p.statusFin==="Aprovado").length,
    };
  });

  const tipoMensal = MESES.map((label,i)=>{
    const m=i+1, base={mes:label};
    TIPOS.forEach(t=>{ base[t]=prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===m&&p.tipo===t).reduce((a,p)=>a+(Number(p.qtd)||0),0); });
    return base;
  });

  const mesesAtivos = [...new Set(prods.map(p=>p.dataCap?.split("/")[1]).filter(Boolean))].length||1;

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
      <div style={{ display:"flex",gap:12,flexWrap:"wrap" }}>
        <KpiCard icon="🎬" label="Total Captações"     value={prods.length}                                  color={B.green}  />
        <KpiCard icon="🎥" label="Total Vídeos"        value={prods.reduce((a,p)=>a+(Number(p.qtd)||0),0)}  color={B.blue}   />
        <KpiCard icon="✅" label="Total Aprovados"     value={prods.filter(p=>p.statusFin==="Aprovado").length} color={B.green}/>
        <KpiCard icon="📊" label="Média Captações/Mês" value={Math.round(prods.length/mesesAtivos)}         color={B.orange} />
      </div>

      <div style={cardStyle()}>
        <SecTitle icon="📈" label="Volume de Produção por Mês"/>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="gV" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={B.green} stopOpacity={0.3}/><stop offset="95%" stopColor={B.green} stopOpacity={0}/></linearGradient>
              <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={B.blue}  stopOpacity={0.3}/><stop offset="95%" stopColor={B.blue}  stopOpacity={0}/></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E1E1E"/>
            <XAxis dataKey="mes" tick={{ fill:B.gray,fontSize:11 }} axisLine={false} tickLine={false}/>
            <YAxis tick={{ fill:B.gray,fontSize:10 }} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{ background:"#1A1A1A",border:`1px solid #333`,borderRadius:8,color:B.white,fontSize:11 }}/>
            <Legend wrapperStyle={{ fontSize:11,color:B.gray }}/>
            <Area type="monotone" dataKey="videos"    stroke={B.green} strokeWidth={2.5} fill="url(#gV)" name="Vídeos"    dot={{ fill:B.green,r:4 }}/>
            <Area type="monotone" dataKey="captacoes" stroke={B.blue}  strokeWidth={2}   fill="url(#gC)" name="Captações" dot={{ fill:B.blue, r:3 }}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={cardStyle()}>
        <SecTitle icon="🎞️" label="Tipos de Conteúdo por Mês"/>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={tipoMensal} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E1E1E"/>
            <XAxis dataKey="mes" tick={{ fill:B.gray,fontSize:11 }} axisLine={false} tickLine={false}/>
            <YAxis tick={{ fill:B.gray,fontSize:10 }} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{ background:"#1A1A1A",border:`1px solid #333`,borderRadius:8,color:B.white,fontSize:11 }}/>
            <Legend wrapperStyle={{ fontSize:11,color:B.gray }}/>
            {TIPOS.map((t,idx)=><Bar key={t} dataKey={t} stackId="a" fill={TIPO_COLORS[t]} radius={idx===TIPOS.length-1?[4,4,0,0]:[0,0,0,0]}/>)}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ── MÉTRICAS ──────────────────────────────────────────────────────────────
function Metricas({ prods }) {
  const META = { cap:45, videos:65, aprovacao:0.92 };
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
      <div style={{ ...cardStyle(),background:"rgba(196,255,0,0.05)",border:`1px solid rgba(196,255,0,0.2)`,display:"flex",gap:16,flexWrap:"wrap",alignItems:"center" }}>
        <span style={{ fontSize:12,color:B.green,fontWeight:900,letterSpacing:1 }}>🎯 META MENSAL</span>
        {["45 captações","65 vídeos entregues","90–95% aprovação"].map(t=>(
          <span key={t} style={{ background:"rgba(196,255,0,0.1)",color:B.green,border:`1px solid rgba(196,255,0,0.3)`,borderRadius:6,padding:"4px 12px",fontSize:11,fontWeight:700 }}>{t}</span>
        ))}
      </div>

      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:11 }}>
          <thead>
            <tr style={{ borderBottom:`1px solid #1E1E1E` }}>
              {["Mês","Captações","Vídeos Entregues","Aprovações","Reprovações","Taxa Aprovação"].map(h=>(
                <th key={h} style={{ padding:"10px 14px",textAlign:"left",color:B.green,fontWeight:800,fontSize:10,textTransform:"uppercase",letterSpacing:1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MESES.map((label,i)=>{
              const m     = i+1;
              const cap   = prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===m).length;
              const vidEnt= prods.filter(p=>p.dataEnt&&parseInt(p.dataEnt.split("/")[1])===m&&p.statusFin==="Aprovado").reduce((a,p)=>a+(Number(p.qtd)||0),0);
              const aprov = prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===m&&p.statusFin==="Aprovado").length;
              const reprov= prods.filter(p=>p.dataCap&&parseInt(p.dataCap.split("/")[1])===m&&p.statusFin==="Reprovado").length;
              const taxa  = cap>0?Math.round((aprov/cap)*100):0;
              return (
                <tr key={m} style={{ background:i%2===0?"#0D0D0D":"#111",borderBottom:`1px solid #181818`,opacity:cap>0?1:0.3 }}>
                  <td style={{ padding:"12px 14px",color:B.white,fontWeight:700 }}>{label} / 2026</td>
                  <td style={{ padding:"12px 14px",textAlign:"center" }}>
                    <span style={{ color:cap>=META.cap?B.green:B.white,fontWeight:700 }}>{cap||"—"}</span>
                    {cap>0&&cap<META.cap&&<span style={{ color:B.orange,fontSize:9,marginLeft:4 }}>/ {META.cap}</span>}
                  </td>
                  <td style={{ padding:"12px 14px",textAlign:"center",color:B.white }}>{vidEnt||"—"}</td>
                  <td style={{ padding:"12px 14px",textAlign:"center",color:B.green,fontWeight:700 }}>{aprov||"—"}</td>
                  <td style={{ padding:"12px 14px",textAlign:"center",color:reprov>0?B.red:B.gray }}>{reprov||"—"}</td>
                  <td style={{ padding:"12px 14px" }}>
                    {cap>0&&(
                      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                        <div style={{ flex:1,height:5,background:"#1E1E1E",borderRadius:3,overflow:"hidden" }}>
                          <div style={{ width:`${taxa}%`,height:"100%",background:taxa>=90?B.green:taxa>=60?B.orange:B.red,borderRadius:3 }}/>
                        </div>
                        <span style={{ color:taxa>=90?B.green:taxa>=60?B.orange:B.red,fontWeight:800,minWidth:32 }}>{taxa}%</span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── CONFIGURAÇÕES ─────────────────────────────────────────────────────────
function Configuracoes({ responsaveis, setResponsaveis }) {
  const [novo, setNovo] = useState("");
  const add = () => {
    const name = novo.trim().toUpperCase();
    if (!name||responsaveis.includes(name)) return;
    setResponsaveis(rs=>[...rs,name]);
    setNovo("");
  };
  const avatarColors = [B.green,B.blue,B.orange,B.purple,B.red,"#FFD700","#00E5CC","#FF69B4"];

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:20,maxWidth:600 }}>
      {/* Equipe */}
      <div style={cardStyle()}>
        <SecTitle icon="👥" label="Equipe — Responsáveis"/>
        <p style={{ fontSize:12,color:B.gray,marginBottom:18,lineHeight:1.7 }}>
          Os membros cadastrados aqui ficam disponíveis como opções de responsável em todas as <strong style={{ color:B.white }}>Captações</strong> e <strong style={{ color:B.white }}>Contratos</strong>.
        </p>
        <div style={{ display:"flex",flexDirection:"column",gap:8,marginBottom:20 }}>
          {responsaveis.map((r,i)=>(
            <div key={r} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",background:"#1A1A1A",borderRadius:8,padding:"10px 14px",border:`1px solid #2A2A2A` }}>
              <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                <div style={{ width:34,height:34,borderRadius:"50%",background:avatarColors[i%avatarColors.length],color:B.black,fontWeight:900,fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Barlow Condensed',sans-serif" }}>{r[0]}</div>
                <div>
                  <div style={{ fontSize:13,fontWeight:700,color:B.white }}>{r}</div>
                  <div style={{ fontSize:10,color:B.gray }}>Membro da equipe</div>
                </div>
              </div>
              {i>=DEFAULT_RESP.length&&(
                <button onClick={()=>setResponsaveis(rs=>rs.filter(x=>x!==r))} style={{ background:"transparent",color:B.red,border:"none",cursor:"pointer",fontSize:18,lineHeight:1 }}>×</button>
              )}
            </div>
          ))}
        </div>
        <div style={{ display:"flex",gap:10 }}>
          <Inp value={novo} onChange={setNovo} placeholder="Nome do novo membro (ex: MARCOS)" style={{ flex:1 }}/>
          <button onClick={add} style={{ background:B.green,color:B.black,border:"none",borderRadius:8,padding:"8px 18px",fontSize:12,fontWeight:900,cursor:"pointer",whiteSpace:"nowrap" }}>+ Adicionar</button>
        </div>
      </div>

      {/* Prazo */}
      <div style={cardStyle()}>
        <SecTitle icon="⚡" label="Sistema de Prazo de Entrega"/>
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {[
            [B.green,  "🟢 Verde",   "5 ou mais dias restantes — prazo saudável, tudo certo"],
            [B.orange, "🟡 Amarelo", "3 a 4 dias restantes — pré-alerta, atenção redobrada"],
            [B.red,    "🔴 Vermelho","0 a 2 dias restantes — urgente, prioridade máxima"],
            [B.pink,   "🚨 Rosa",    "Prazo ultrapassado — atrasado, acionar imediatamente"],
            [B.green,  "✅ Verde",   "Entrega aprovada — concluído com sucesso"],
          ].map(([color,label,desc])=>(
            <div key={label} style={{ display:"flex",alignItems:"flex-start",gap:12,background:"#1A1A1A",borderRadius:8,padding:"10px 14px",border:`1px solid #2A2A2A` }}>
              <span style={{ color,fontWeight:800,fontSize:12,minWidth:90 }}>{label}</span>
              <span style={{ fontSize:12,color:B.gray,lineHeight:1.5 }}>{desc}</span>
            </div>
          ))}
          <div style={{ marginTop:6,fontSize:12,color:B.gray,background:"rgba(196,255,0,0.05)",borderRadius:8,padding:"10px 14px",border:`1px solid rgba(196,255,0,0.15)` }}>
            📅 <strong style={{ color:B.white }}>Auto-prazo:</strong> ao inserir a data de captação, a data de entrega é sugerida automaticamente com <strong style={{ color:B.green }}>7 dias úteis</strong> (pode ser ajustada manualmente).
          </div>
        </div>
      </div>
    </div>
  );
}

// ── LOCALSTORAGE HOOK ─────────────────────────────────────────────────────
function useLS(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initial;
    } catch { return initial; }
  });
  const set = (v) => {
    const next = typeof v === "function" ? v(val) : v;
    setVal(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  };
  return [val, set];
}

// ── APP ───────────────────────────────────────────────────────────────────
export default function App() {
  const [prods,        setProds]        = useLS("trfilms_prods",        []);
  const [contratos,    setContratos]    = useLS("trfilms_contratos",    initialContratos);
  const [orcamentos,   setOrcamentos]   = useLS("trfilms_orcamentos",   []);
  const [responsaveis, setResponsaveis] = useLS("trfilms_responsaveis", DEFAULT_RESP);
  const [view,          setView]          = useState("dashboard");

  const nav = [
    { id:"dashboard",  label:"Dashboard",    icon:"📊" },
    { id:"producoes",  label:"Produções",     icon:"🎬" },
    { id:"contratos",  label:"Contratos",     icon:"📋" },
    { id:"orcamentos", label:"Orçamentos",    icon:"💼" },
    { id:"clientes",   label:"Clientes",      icon:"👥" },
    { id:"mensal",     label:"Produção/Mês",  icon:"📈" },
    { id:"metricas",   label:"Métricas",      icon:"🏆" },
    { id:"config",     label:"Configurações", icon:"⚙️" },
  ];

  const cur = nav.find(n=>n.id===view);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:${B.black};color:${B.white};font-family:'DM Sans',sans-serif;}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-track{background:#111;}
        ::-webkit-scrollbar-thumb{background:#2A2A2A;border-radius:4px;}
        select option{background:#1A1A1A;}
        input::placeholder{color:#444;}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.55}}
      `}</style>

      <div style={{ minHeight:"100vh",background:B.black,display:"flex",flexDirection:"column" }}>
        {/* ─ HEADER */}
        <header style={{ background:"#080808",borderBottom:`1px solid #141414`,padding:"0 20px",display:"flex",alignItems:"center",gap:14,height:54,position:"sticky",top:0,zIndex:100,flexWrap:"wrap" }}>
          {/* Logo */}
          <div style={{ display:"flex",alignItems:"center",gap:10,flexShrink:0 }}>
            <div style={{ background:B.green,borderRadius:7,padding:"3px 9px" }}>
              <span style={{ fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:15,color:B.black,letterSpacing:1 }}>TR</span>
            </div>
            <div>
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:14,color:B.white,letterSpacing:3 }}>FILMS</div>
              <div style={{ fontSize:8,color:B.gray,letterSpacing:2,textTransform:"uppercase",marginTop:-2 }}>Gestão</div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ display:"flex",gap:2,flexWrap:"wrap",flex:1 }}>
            {nav.map(({id,label,icon})=>(
              <button key={id} onClick={()=>setView(id)}
                style={{ background:view===id?B.green:"transparent",color:view===id?B.black:B.gray,border:"none",borderRadius:7,padding:"5px 11px",fontSize:11,fontWeight:view===id?900:500,cursor:"pointer",transition:"all 0.15s",whiteSpace:"nowrap" }}>
                {icon} {label}
              </button>
            ))}
          </nav>

          {/* Contador */}
          <div style={{ fontSize:10,color:"#2A2A2A",flexShrink:0,whiteSpace:"nowrap" }}>
            {prods.length} proj · {prods.reduce((a,p)=>a+(Number(p.qtd)||0),0)} vídeos
          </div>
        </header>

        {/* ─ MAIN */}
        <main style={{ padding:24,maxWidth:1440,margin:"0 auto",width:"100%",flex:1 }}>
          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:9,color:B.green,fontWeight:800,letterSpacing:3,textTransform:"uppercase",marginBottom:3 }}>{cur?.icon} Grupo TR · TR Films</div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:26,color:B.white,letterSpacing:1,textTransform:"uppercase" }}>{cur?.label}</div>
          </div>

          {view==="dashboard"  && <Dashboard    prods={prods}/>}
          {view==="producoes"  && <Producoes     prods={prods} setProds={setProds} responsaveis={responsaveis}/>}
          {view==="contratos"  && <Contratos     contratos={contratos} setContratos={setContratos} prods={prods}/>}
          {view==="orcamentos" && <Orcamentos    orcamentos={orcamentos} setOrcamentos={setOrcamentos}/>}
          {view==="clientes"   && <Clientes      prods={prods}/>}
          {view==="mensal"     && <ProducaoMensal prods={prods}/>}
          {view==="metricas"   && <Metricas      prods={prods}/>}
          {view==="config"     && <Configuracoes responsaveis={responsaveis} setResponsaveis={setResponsaveis}/>}
        </main>

        {/* ─ FOOTER */}
        <footer style={{ borderTop:`1px solid #141414`,padding:"10px 24px",display:"flex",justifyContent:"space-between",fontSize:10,color:"#222" }}>
          <span>TR Films · Grupo TR · Sistema de Gestão Audiovisual</span>
          <span style={{ color:B.green,fontWeight:700,letterSpacing:2 }}>MANTENHA-SE EM MOVIMENTO</span>
        </footer>
      </div>
    </>
  );
}
