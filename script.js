'use strict';
const CONFIG = {
  API_URL: '',          // Isi hanya dengan endpoint resmi yang sudah dikonfirmasi
  STALE_DAYS: 30
};
const CATEGORIES = {Tools:'Apps and utilities', Community:'Groups and initiatives', Tokens:'Token projects'};

// Informasi publik (bukan verifikasi). Cek ulang sebelum dipakai.
const REFERENCE = [{
  id:'montra', name:'Montra', ticker:'MONTRA', category:'Tokens',
  description:'Montra Markets describes itself as a launch platform on Elysium, with token discovery through Uniswap v4 pools. MONTRA is its platform token.',
  contract:'0x063f7cc5339f92a5fd7baf3d22233044fda1f327',
  website:'https://montramarkets.xyz/', docs:'https://montramarkets.xyz/docs',
  github:'https://github.com/montramarkets/montramarkets', x:'https://x.com/MontraXYZ',
  updatedAt:'2026-11-27', source:'Public info (GitHub README)'
}];
// Proyek fiktif: tanpa tautan, alamat sengaja tidak valid.
const DEMO = [
  ['Orbit Kit','ORBK','Tools','A sample toolkit for reading on-chain activity.'],
  ['Halo Collective','HALO','Community','A sample community hub for builders and newcomers.'],
  ['Lumen Scan','LUMN','Tools','A sample contract lookup utility.'],
  ['Petal','PETL','Tokens','A sample community token profile.'],
  ['Elysian Guild','GUILD','Community','A sample group running workshops and meetups.']
].map(([name,ticker,category,description],i)=>({
  id:'demo-'+i, name, ticker, category, description,
  contract:'0xDEMO'+String(i+1).padStart(36,'0'), updatedAt:`2026-12-${10+i}`, source:'DEMO DATA'
}));

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const safeUrl = u => /^https:\/\/[^\s]+$/i.test(u || '') ? u : '';
function load(key){ try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch { return []; } }
function save(key,v){ try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } }

let projects = [], watch = load('electo:watch'), subs = load('electo:subs');
const state = {q:'', cat:'All', sort:'az', view:'all'};

// Sesuaikan fungsi ini dengan bentuk respons API resmi nanti.
const fromApi = p => ({...p, id:String(p.id), source:'Live data'});

async function getData(){
  const demo = {items:[...REFERENCE, ...DEMO], updatedAt:'2026-12-14', live:false};
  if(!CONFIG.API_URL) return demo;
  try{
    const res = await fetch(CONFIG.API_URL, {signal:AbortSignal.timeout(8000)});
    if(!res.ok) throw new Error(res.status);
    const json = await res.json();
    return {items:json.items.map(fromApi), updatedAt:json.updatedAt, live:true};
  }catch{ return {...demo, failed:true}; }
}

function card(p, pending){
  const saved = watch.includes(p.id);
  return `<article class="card">
    <div class="head"><span class="logo" aria-hidden="true">${esc(p.name[0])}</span><div><h3>${esc(p.name)}</h3><span class="note">${esc(p.ticker)} · ${esc(p.category)}</span></div></div>
    <p>${esc(p.description.slice(0,110))}${p.description.length>110?'…':''}</p>
    ${p.contract?`<code>${esc(p.contract)}</code>`:''}
    <div><span class="tag">${esc(pending?'Pending Review — Community Submitted':p.source)}</span></div>
    <div class="actions"><button class="btn dark" data-open="${esc(p.id)}">View Project</button>
    ${pending?`<button class="btn" data-remove="${esc(p.id)}">Delete</button>`:`<button class="btn" data-save="${esc(p.id)}" aria-pressed="${saved}">${saved?'★ Saved':'☆ Bookmark'}</button>`}</div></article>`;
}

function render(){
  const q = state.q.trim().toLowerCase();
  const list = projects.filter(p =>
    (state.view==='all' || watch.includes(p.id)) &&
    (state.cat==='All' || p.category===state.cat) &&
    [p.name,p.ticker,p.category,p.contract].some(v => String(v||'').toLowerCase().includes(q)));
  list.sort((a,b) => state.sort==='new' ? String(b.updatedAt).localeCompare(String(a.updatedAt))
    : a.name.localeCompare(b.name) * (state.sort==='za'?-1:1));
  $('#grid').innerHTML = list.map(p=>card(p)).join('') ||
    `<p>${state.view==='watch' && !watch.length ? 'Your watchlist is empty. Bookmark a project to keep it here.' : 'No projects match. Try another search or category.'}</p>`;
  $('#subs').innerHTML = subs.map(p=>card(p,true)).join('');
  $('#exploreTitle').textContent = state.view==='watch' ? 'Watchlist' : 'Explore Projects';
  $('#watchCount').textContent = projects.filter(p=>watch.includes(p.id)).length;
  $('#sTotal').textContent = projects.length;
  $('#sCat').textContent = Object.keys(CATEGORIES).length;
  $('#sSub').textContent = subs.length;
  $('#filters').innerHTML = ['All',...Object.keys(CATEGORIES)].map(c=>`<button class="chip ${state.cat===c?'on':''}" data-cat="${c}" aria-pressed="${state.cat===c}">${c}</button>`).join('');
}
function fadeGrid(){ const g=$('#grid'); g.style.animation='none'; g.offsetWidth; g.style.animation=''; }

function openDetail(id){
  const pending = subs.some(p=>p.id===id);
  const p = [...projects,...subs].find(p=>p.id===id); if(!p) return;
  const links = {website:'Official Website',docs:'Documentation',github:'GitHub',x:'X / Twitter',telegram:'Telegram'};
  $('#modal').innerHTML = `<div class="head"><span class="logo">${esc(p.name[0])}</span><div><h2 style="margin:0">${esc(p.name)}</h2><span>${esc(p.ticker)} · ${esc(p.category)}</span></div></div>
    <span class="tag">${esc(pending?'Pending Review — Community Submitted':p.source)}</span>
    <p>${esc(p.description)}</p>
    <p><strong>Contract address</strong><br><code>${esc(p.contract||'Not available')}</code></p>
    <ul style="list-style:none">${Object.entries(links).map(([k,label])=>`<li>${label}: ${safeUrl(p[k])?`<a href="${esc(p[k])}" target="_blank" rel="noopener noreferrer">${esc(p[k])}</a>`:'Not available'}</li>`).join('')}</ul>
    <p class="note">Last updated: ${esc(p.updatedAt)}. Not verified by ELECTO. Check links and addresses yourself.</p>
    <form method="dialog"><button class="btn dark">Close</button></form>`;
  $('#modal').showModal();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-open],[data-save],[data-remove],[data-cat],[data-view],nav a,#searchBtn,#menuBtn');
  if(e.target===$('#modal')) $('#modal').close();
  if(!t) return;
  const d = t.dataset;
  if(t.id==='menuBtn'){ t.setAttribute('aria-expanded', $('#links').classList.toggle('open')); return; }
  $('#links').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded','false');
  if(t.id==='searchBtn'){ $('#search').focus(); return; }
  if(d.open) return openDetail(d.open);
  if(d.save){ watch = watch.includes(d.save) ? watch.filter(i=>i!==d.save) : [...watch,d.save];
    if(!save('electo:watch',watch)) showStatus('Your browser blocked storage, so the watchlist will not persist.',true); }
  if(d.remove){ subs = subs.filter(p=>p.id!==d.remove); save('electo:subs',subs); }
  if(d.view){ state.view=d.view; state.cat='All'; fadeGrid(); }
  if(d.cat){ state.cat=d.cat; state.view='all'; fadeGrid(); if(t.closest('#cats')) $('#explore').scrollIntoView(); }
  render();
});
$('#search').addEventListener('input', e => { state.q=e.target.value; state.view='all'; render(); });
$('#search').addEventListener('keydown', e => { if(e.key==='Enter') $('#explore').scrollIntoView(); });
$('#sort').addEventListener('change', e => { state.sort=e.target.value; render(); });
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const p = Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]));
  if(!p.name || !p.description){ $('#formMsg').textContent='Fill in the project name and description.'; return; }
  const next = [...subs, {...p, id:'sub-'+Date.now(), updatedAt:new Date().toISOString().slice(0,10)}];
  if(!save('electo:subs',next)){ $('#formMsg').textContent='Could not save: browser storage is unavailable or full.'; return; }
  subs = next; e.target.reset(); render();
  $('#formMsg').textContent='Saved in this browser as “Pending Review — Community Submitted”.';
});

function showStatus(msg,warn){ const s=$('#status'); s.textContent=msg; s.classList.toggle('warn',!!warn); }

$('#cats').innerHTML = Object.entries(CATEGORIES).map(([c,d])=>`<button data-cat="${c}"><strong>${c}</strong>${d}</button>`).join('');
getData().then(data => {
  projects = data.items;
  const stale = !(Date.now() - Date.parse(data.updatedAt) <= CONFIG.STALE_DAYS*864e5);
  const msg = [data.live?'Live data.':'DEMO DATA, plus one Montra entry from public sources.', `Updated: ${data.updatedAt || 'unknown'}.`];
  if(data.failed) msg.unshift('Live data failed to load. Showing demo data.');
  if(stale) msg.push('This data may be out of date.');
  if(data.live) document.querySelector('.hero .tag').remove();
  showStatus(msg.join(' '), data.failed || stale);
  render();
});
