(() => {
 'use strict';
 const embedded = new URLSearchParams(location.search).get('embed') === '1';
 if (embedded) document.body.classList.add('embedded');
 const $ = id => document.getElementById(id);
 const NS = 'http://www.w3.org/2000/svg';
 const SHAPE_TAGS = new Set(['rect', 'polygon', 'path', 'circle', 'ellipse', 'polyline', 'line']);
 const EDITABLE_TAGS = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text']);
 const ALLOWED_EDIT_KEYS = new Set([
  'x', 'y', 'text', 'fill', 'stroke', 'strokeWidth', 'strokeDasharray',
  'opacity', 'fontSize', 'fontWeight', 'fontFamily', 'hidden', 'removeFilter'
 ]);
 const FORBIDDEN_DASH_RE = /(--|---|\u2013|\u2014)/g;
 const CJK_RE = /[\u4e00-\u9fff]/;
 const CLOUD_STORAGE_KEY = 'vivid-cloud-arch-projects-v1';
 const ARCH_ASSET_BASE = window.VIVID_ARCHITECTURE_BASE ?? 'architecture-assets/';

 const DEFAULT_PRESETS = {
  palettes: [
   {
    id: 'prism-nature-lavender',
    name: 'PRISM · Nature Lavender',
    subtitle: 'PRISM-BOF 实证色系 · 湖蓝主角 + 薰衣草基线 + 柔白画布',
    canvasBg: '#F7FAFD', ink: '#1E293B', navy: '#2C4A7E',
    roles: [
     { id: 'hero', name: '核心主角 (Teal)', fill: '#E0F4F8', stroke: '#00869E', text: '#00697B', strokeWidth: 1.6 },
     { id: 'navy', name: '物理锚点 (Navy)', fill: '#EDF3FA', stroke: '#2C4A7E', text: '#1B3562', strokeWidth: 1.5 },
     { id: 'sage', name: '增益 / 验证 (Sage)', fill: '#EAF7F2', stroke: '#2A9D78', text: '#167A5A', strokeWidth: 1.5 },
     { id: 'lavender', name: '基线 / 先验 (Lavender)', fill: '#F1EEF9', stroke: '#7F72AE', text: '#65588D', strokeWidth: 1.4 },
     { id: 'amber', name: '机制特征 (Amber)', fill: '#FEF6E7', stroke: '#B97317', text: '#9E6110', strokeWidth: 1.4 },
     { id: 'coral', name: '退化 / 异常 (Coral)', fill: '#FDECE8', stroke: '#E0583A', text: '#AF381E', strokeWidth: 1.5 },
     { id: 'frame', name: '白底虚线外框', fill: '#FFFFFF', stroke: '#64748B', text: '#1E293B', strokeWidth: 1.2, strokeDasharray: '5 3' },
     { id: 'subtle', name: '浅灰容器面板', fill: '#F7FAFD', stroke: '#CBD5E1', text: '#1E293B', strokeWidth: 1.0 }
    ]
   },
   {
    id: 'aegis-tri-axiom',
    name: 'AEGIS · 三公理极简风',
    subtitle: '蓝 / 青 / 赭三泳道极简扁平卡片 · 理论与算法流程',
    canvasBg: '#FFFFFF', ink: '#1E293B', navy: '#1F4E79',
    roles: [
     { id: 'axiom1', name: '公理一 / 状态隔离', fill: '#EFF4FA', stroke: '#1F4E79', text: '#1F4E79', strokeWidth: 1.5 },
     { id: 'axiom2', name: '公理二 / 慢速认证', fill: '#FDF5EC', stroke: '#9A5416', text: '#8C4B0C', strokeWidth: 1.5 },
     { id: 'axiom3', name: '公理三 / 快速动作', fill: '#EEF7F4', stroke: '#0E6B5E', text: '#0E6B5E', strokeWidth: 1.5 },
     { id: 'neutral', name: '中性卡片', fill: '#F8FAFC', stroke: '#475569', text: '#1E293B', strokeWidth: 1.2 },
     { id: 'frame', name: '虚线阶段泳道', fill: '#FFFFFF', stroke: '#94A3B8', text: '#1E293B', strokeWidth: 1.1, strokeDasharray: '6 4' },
     { id: 'alert', name: '否决 / 隔离态', fill: '#FEF2F2', stroke: '#B43730', text: '#991B1B', strokeWidth: 1.4 }
    ]
   },
   {
    id: 'cvpr-flat-drawio',
    name: 'CVPR · Flat Draw.io',
    subtitle: '经典扁平学术风 · 浅底同色细边 + 白底虚线分组框',
    canvasBg: '#FFFFFF', ink: '#1E293B', navy: '#1D4ED8',
    roles: [
     { id: 'blue', name: '核心模块 (Steel Blue)', fill: '#EBF3FC', stroke: '#3B74B8', text: '#1E3A5F', strokeWidth: 1.4 },
     { id: 'teal', name: '融合算子 (Teal)', fill: '#E6F5F3', stroke: '#1F8A7C', text: '#135E54', strokeWidth: 1.4 },
     { id: 'purple', name: '编码 / 表征 (Violet)', fill: '#F3EFFB', stroke: '#765BB5', text: '#4E3883', strokeWidth: 1.4 },
     { id: 'amber', name: '输入 / 损失 (Amber)', fill: '#FFF7E8', stroke: '#C98223', text: '#8A520D', strokeWidth: 1.4 },
     { id: 'rose', name: '约束 / 门控 (Rose)', fill: '#FCEEEE', stroke: '#C7524A', text: '#8F2D27', strokeWidth: 1.4 },
     { id: 'frame', name: '白底虚线分组框', fill: '#FFFFFF', stroke: '#7B8A9E', text: '#1E293B', strokeWidth: 1.15, strokeDasharray: '5 3' }
    ]
   },
   {
    id: 'kbs-semantic-modular',
    name: 'KBS · 语义分层总览',
    subtitle: 'Graphical Abstract 多阶段分区 · 校验 / 界 / 序贯 / 认证',
    canvasBg: '#FFFFFF', ink: '#1E293B', navy: '#1E3A5F',
    roles: [
     { id: 'proxy', name: '代理校验区 (Orchid)', fill: '#F7E7F5', stroke: '#B56EB0', text: '#5D2A59', strokeWidth: 1.4 },
     { id: 'bounds', name: '结构上界区 (Sky)', fill: '#E3F3FD', stroke: '#3B95D1', text: '#164E78', strokeWidth: 1.4 },
     { id: 'seq', name: '序贯检验区 (Sunbeam)', fill: '#FEF8D9', stroke: '#CFA223', text: '#6E5206', strokeWidth: 1.4 },
     { id: 'cert', name: '认证决策 (Emerald)', fill: '#E6F7E8', stroke: '#389E4D', text: '#1A5E29', strokeWidth: 1.6 },
     { id: 'abstain', name: '挂起 / 弃权 (Gold)', fill: '#FDEFC9', stroke: '#CC8A14', text: '#784D05', strokeWidth: 1.6 },
     { id: 'frame', name: '底部流程白框', fill: '#F8FAFC', stroke: '#CBD5E1', text: '#1E293B', strokeWidth: 1.0 }
    ]
   },
   {
    id: 'cell-morandi-coral',
    name: 'Cell · 莫兰迪珊瑚青',
    subtitle: '生命科学 / 医学期刊爆款 · 珊瑚粉 + 莫兰迪青 + 柔雾紫',
    canvasBg: '#FCFBF9', ink: '#262322', navy: '#2E5B66',
    roles: [
     { id: 'coral', name: '核心机制 (Coral)', fill: '#FBECE8', stroke: '#D16A5A', text: '#8C3527', strokeWidth: 1.5 },
     { id: 'teal', name: '通路模块 (Morandi Teal)', fill: '#E6F2F2', stroke: '#3D8387', text: '#1E5457', strokeWidth: 1.5 },
     { id: 'mauve', name: '调控因子 (Soft Mauve)', fill: '#F3EDF6', stroke: '#8D6E9E', text: '#553B63', strokeWidth: 1.4 },
     { id: 'sand', name: '环境 / 基底 (Warm Sand)', fill: '#FBF4E6', stroke: '#B88B4A', text: '#6E4F1D', strokeWidth: 1.4 },
     { id: 'olive', name: '表型输出 (Sage Olive)', fill: '#ECF4EB', stroke: '#5C8D63', text: '#2F5936', strokeWidth: 1.5 },
     { id: 'frame', name: '暖白虚线外框', fill: '#FFFFFF', stroke: '#9C948D', text: '#262322', strokeWidth: 1.1, strokeDasharray: '5 3' }
    ]
   },
   {
    id: 'neurips-monochrome-accent',
    name: 'NeurIPS · 极简墨灰聚焦',
    subtitle: '顶会理论论文极简美学 · 高级冷灰阶层次 + 单点靛蓝主角',
    canvasBg: '#FFFFFF', ink: '#111827', navy: '#1E1B4B',
    roles: [
     { id: 'focus', name: '唯一创新焦点 (Indigo)', fill: '#EEF2FF', stroke: '#4338CA', text: '#312E81', strokeWidth: 1.8 },
     { id: 'secondary', name: '辅助聚焦 (Cyan)', fill: '#ECFEFF', stroke: '#0E7490', text: '#155E75', strokeWidth: 1.5 },
     { id: 'gray1', name: '主模块 (Slate 100)', fill: '#F1F5F9', stroke: '#475569', text: '#0F172A', strokeWidth: 1.3 },
     { id: 'gray2', name: '次模块 (Slate 50)', fill: '#F8FAFC', stroke: '#64748B', text: '#1E293B', strokeWidth: 1.1 },
     { id: 'gray3', name: '基础输入 (Neutral)', fill: '#FFFFFF', stroke: '#334155', text: '#0F172A', strokeWidth: 1.2 },
     { id: 'frame', name: '极简虚线边界', fill: '#FFFFFF', stroke: '#94A3B8', text: '#334155', strokeWidth: 1.0, strokeDasharray: '4 3' }
    ]
   }
  ],
  print_profiles: [
   { id: 'free', name: '自由适配', width_pt: null },
   { id: 'ieee-double', name: 'IEEE 双栏 (7.16")', width_pt: 515.5 },
   { id: 'ieee-single', name: 'IEEE 单栏 (3.48")', width_pt: 250.6 },
   { id: 'nature-double', name: 'Nature 双栏 (183mm)', width_pt: 518.7 },
   { id: 'nature-single', name: 'Nature 单栏 (89mm)', width_pt: 252.3 },
   { id: 'pptx-12in', name: '12" PPT (0.55×)', width_pt: 475.2 }
  ],
  linewidth_pyramid: [
   { label: 'Hero 2.4', value: 2.4 }, { label: 'Truth 1.8', value: 1.8 },
   { label: 'Warn 1.6', value: 1.6 }, { label: 'Base 1.5', value: 1.5 },
   { label: 'Thin 1.0', value: 1.0 }, { label: 'Edge 0.7', value: 0.7 }
  ]
 };

 let token = '', cloudMode = false, cloudCatalog = null;
 let project = null, svg = null;
 let nodes = new Map(), baseNodes = new Map(), owner = new Map();
 let selected = new Set(), edits = {}, undo = [], redo = [], saved = '';
 let busy = false, drag = null, pan = null, spaceDown = false, zoom = 1, overlay = null;
 let presets = DEFAULT_PRESETS, currentPresetId = 'prism-nature-lavender';
 let qaIssues = [];

 const clone = x => typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x));
 const signature = () => JSON.stringify(edits);
 const dirty = () => !!project && signature() !== saved;

 function status(message, error = false) {
  $('status').textContent = message;
  $('status').classList.toggle('error', error);
 }

 async function api(path, body) {
  const r = await fetch('/api/' + path, {
   method: body === undefined ? 'GET' : 'POST',
   headers: body === undefined ? {} : { 'Content-Type': 'application/json', 'x-vivid-token': token },
   body: body === undefined ? undefined : JSON.stringify(body)
  });
  let d;
  try { d = await r.json(); } catch { throw Error('本地服务未返回有效结果。'); }
  if (!r.ok) throw Error(d.error?.message || '请求失败');
  return d;
 }

 async function work(fn) {
  if (busy) return;
  busy = true;
  buttons();
  try { await fn(); }
  catch (e) { status(e.message, true); }
  finally { busy = false; buttons(); }
 }

 function buttons() {
  for (const id of ['save', 'export', 'backup', 'recolor-all', 'flatten-ai']) {
   const el = $(id);
   if (el) el.disabled = !project || busy;
  }
  $('undo').disabled = !undo.length || busy;
  $('redo').disabled = !redo.length || busy;
  $('move').disabled = !project || busy;
  $('restore').disabled = !project || busy;
  $('rename-project').hidden = !project;
  document.querySelector('.editor-bar').classList.toggle('busy', busy);
  const selUnits = selectedUnits().length;
  document.querySelectorAll('#align-bar button').forEach(b => {
   const need = ['distX', 'distY'].includes(b.dataset.align) ? 3 : 2;
   b.disabled = !project || busy || selUnits < need;
  });
 }

 function changed() {
  if (embedded) parent.postMessage({ vividArchitecture: true, type: 'change' }, location.origin);
  buttons();
  if (project) {
   const modeTag = cloudMode ? '云端精修 · ' : '';
   status(`${modeTag}版本 ${project.revision} · ${dirty() ? '有未保存修改' : '已保存'} · ${selected.size} 项选中`);
  }
 }

 function checkpoint(before) {
  if (JSON.stringify(before) === signature()) return;
  undo.push(before);
  if (undo.length > 100) undo.shift();
  redo = [];
  changed();
  scheduleQA();
 }

 /* ==================== Client-Side Static Cloud Engine ==================== */
 function readCloudStore() {
  try { return JSON.parse(localStorage.getItem(CLOUD_STORAGE_KEY) || '[]'); }
  catch { return []; }
 }

 function writeCloudStore(items) {
  try { localStorage.setItem(CLOUD_STORAGE_KEY, JSON.stringify(items.slice(0, 12))); }
  catch {
   // If custom SVGs exceed quota, keep metadata + recent 4 projects
   try { localStorage.setItem(CLOUD_STORAGE_KEY, JSON.stringify(items.slice(0, 4))); } catch {}
  }
 }

 async function loadCloudCatalog() {
  if (cloudCatalog) return cloudCatalog;
  const r = await fetch(ARCH_ASSET_BASE + 'catalog.json');
  if (!r.ok) throw Error('未能加载架构资产目录 catalog.json。');
  cloudCatalog = await r.json();
  return cloudCatalog;
 }

 function sanitizeCustomSvgClient(rawSvg) {
  if (!rawSvg || !rawSvg.trim()) throw Error('请选择有效的 SVG 文件。');
  const parsed = new DOMParser().parseFromString(rawSvg, 'image/svg+xml');
  if (parsed.querySelector('parsererror')) throw Error('SVG 文件解析失败，请确认文件完整。');
  const root = parsed.documentElement;
  if (root.tagName.toLowerCase() !== 'svg') throw Error('根节点必须为 <svg>。');
  root.querySelectorAll('script, foreignObject').forEach(el => el.remove());
  root.querySelectorAll('*').forEach(el => {
   for (const attr of [...el.attributes]) {
    const n = attr.name.toLowerCase();
    if (n.startsWith('on') || ((n === 'href' || n === 'xlink:href') && attr.value.trim().toLowerCase().startsWith('javascript:'))) {
     el.removeAttribute(attr.name);
    }
   }
  });
  if (!root.getAttribute('viewBox')) {
   const num = (v, fb) => { const m = String(v || '').match(/[\d.]+/); return m ? parseFloat(m[0]) : fb; };
   root.setAttribute('viewBox', `0 0 ${num(root.getAttribute('width'), 1200)} ${num(root.getAttribute('height'), 720)}`);
  }
  const components = [];
  let idx = 0;
  for (const ch of root.children) {
   if (ch.tagName.toLowerCase() !== 'g') continue;
   let gid = ch.getAttribute('id');
   if (!gid) { gid = 'custom-group-' + (++idx); ch.setAttribute('id', gid); }
   const label = ch.getAttribute('data-name') || ch.getAttribute('aria-label') ||
    [...ch.querySelectorAll('text')].map(t => t.textContent.trim()).find(Boolean)?.slice(0, 36) || gid;
   components.push({ id: gid, name: label, group_ids: [gid] });
  }
  return { root, structure: { source: 'custom-svg-import', components } };
 }

 function normalizeSvgClient(svgRoot, structure) {
  const items = [];
  const used = new Set();
  const skip = new Set(['defs', 'style', 'metadata', 'title', 'desc', 'clippath', 'mask']);
  function walk(node, groups) {
   const tag = node.tagName.toLowerCase();
   if (skip.has(tag)) return;
   if (EDITABLE_TAGS.has(tag)) {
    let key = node.getAttribute('data-asset-key') || node.getAttribute('id') || ('edit-' + (items.length + 1));
    if (used.has(key)) key = `${key}-${items.length + 1}`;
    used.add(key);
    node.setAttribute('data-asset-key', key);
    items.push({ key, tag, group_ids: groups });
    return;
   }
   const nextGroups = (tag === 'g' && node.getAttribute('id')) ? [...groups, node.getAttribute('id')] : groups;
   for (const ch of node.children) walk(ch, nextGroups);
  }
  walk(svgRoot, []);
  const ownership = new Map();
  const comps = structure?.components || [];
  for (const c of comps) {
   const explicit = new Set(c.element_keys || []);
   const gids = new Set(c.group_ids || []);
   for (const item of items) {
    if (ownership.has(item.key)) continue;
    if (explicit.has(item.key) || item.group_ids.some(g => gids.has(g))) {
     ownership.set(item.key, c.id);
    }
   }
  }
  const modules = [];
  for (const c of comps) {
   const keys = items.filter(i => ownership.get(i.key) === c.id).map(i => i.key);
   if (keys.length) modules.push({ id: c.id, name: c.name || c.id, keys });
  }
  for (const item of items) {
   if (!ownership.has(item.key)) {
    modules.push({ id: 'object:' + item.key, name: (item.tag === 'text' ? '独立文字' : '独立图元') + ' · ' + item.key, keys: [item.key] });
   }
  }
  return { modules, items };
 }

 function computeMotionFromMountedSvg(svgEl) {
  const inv = svgEl.getScreenCTM().inverse();
  const mat = el => {
   const m = inv.multiply(el.parentElement.getScreenCTM());
   return [m.a, m.b, m.c, m.d];
  };
  const clipGroups = [...svgEl.querySelectorAll('g')].filter(g => getComputedStyle(g).clipPath !== 'none' && g.querySelector('[data-asset-key]'));
  clipGroups.forEach((g, i) => g.setAttribute('data-editor-clip-key', 'clip-' + i));
  const parentClip = el => el.parentElement?.closest('[data-editor-clip-key]')?.getAttribute('data-editor-clip-key') || null;
  const objects = {};
  for (const el of svgEl.querySelectorAll('[data-asset-key]')) {
   objects[el.getAttribute('data-asset-key')] = { matrix: mat(el), clip: parentClip(el) };
  }
  const clips = clipGroups.map(g => ({
   id: g.getAttribute('data-editor-clip-key'),
   parent: parentClip(g),
   keys: [...g.querySelectorAll('[data-asset-key]')].map(e => e.getAttribute('data-asset-key')),
   matrix: mat(g),
   transform: g.getAttribute('transform') || ''
  }));
  return { objects, clips };
 }

 async function openCloudAsset(assetCode, savedEdits = {}, customName = null, customId = null) {
  const cat = await loadCloudCatalog();
  const card = cat.find(a => a.display_code === assetCode || a.id === assetCode);
  if (!card) throw Error(`未找到架构资源 ${assetCode}。`);
  const relDir = String(card.directory || '').replace(/^architecture\//, '');
  status(`正在载入 ${card.display_code} · ${card.name}…`);
  const [svgResp, structResp] = await Promise.all([
   fetch(ARCH_ASSET_BASE + relDir + '/diagram.svg'),
   fetch(ARCH_ASSET_BASE + relDir + '/structure.json')
  ]);
  if (!svgResp.ok) throw Error(`未能读取 ${card.display_code} 的 SVG 底稿。`);
  const svgText = await svgResp.text();
  const structure = structResp.ok ? await structResp.json() : { components: [] };
  const parsed = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  if (parsed.querySelector('parsererror')) throw Error('SVG 解析失败。');
  const root = parsed.documentElement;
  const { modules } = normalizeSvgClient(root, structure);
  const pid = customId || ('cloud-' + card.display_code + '-' + Date.now().toString(36));
  const p = {
   id: pid,
   name: customName || `${card.display_code} · ${card.name}`,
   asset: card.display_code,
   revision: 1,
   edits: clone(savedEdits || {}),
   svg: new XMLSerializer().serializeToString(root),
   modules,
   motion: null
  };
  mount(p);
 }

 function serializeCleanSvg() {
  const cloneSvg = svg.cloneNode(true);
  cloneSvg.querySelectorAll('[data-editor-overlay="true"]').forEach(el => el.remove());
  if (!cloneSvg.getAttribute('xmlns')) cloneSvg.setAttribute('xmlns', NS);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(cloneSvg);
 }

 function showMobileExportModal({ title, pngDataUrl, svgText, filename, blobUrl }) {
  let modal = document.getElementById('ac-export-modal');
  if (!modal) {
   modal = document.createElement('div');
   modal.id = 'ac-export-modal';
   modal.className = 'ac-export-modal';
   modal.innerHTML = `<div class="ac-export-card" role="dialog" aria-modal="true"><div class="ac-export-head"><b id="ac-exp-title"></b><button type="button" id="ac-exp-close" aria-label="关闭">×</button></div><div id="ac-exp-body" class="ac-export-body"></div></div>`;
   modal.onclick = e => { if (e.target === modal) modal.hidden = true; };
   modal.querySelector('#ac-exp-close').onclick = () => { modal.hidden = true; };
   document.body.append(modal);
  }
  modal.querySelector('#ac-exp-title').textContent = title;
  const body = modal.querySelector('#ac-exp-body');
  body.replaceChildren();
  if (pngDataUrl) {
   const tip = document.createElement('p');
   tip.className = 'ac-exp-tip';
   tip.textContent = '华为 / 安卓 / 微信浏览器可直接「长按下方高清图片」保存到相册或转发给好友：';
   const img = document.createElement('img');
   img.src = pngDataUrl;
   img.alt = filename;
   img.className = 'ac-exp-preview';
   const row = document.createElement('div');
   row.className = 'ac-exp-actions';
   const dl = document.createElement('a');
   dl.href = blobUrl || pngDataUrl;
   dl.download = filename;
   dl.className = 'button primary';
   dl.textContent = '直接下载 PNG 文件 ↗';
   row.append(dl);
   body.append(tip, img, row);
  } else if (svgText) {
   const tip = document.createElement('p');
   tip.className = 'ac-exp-tip';
   tip.textContent = '如手机微信拦截文件下载，可点击右上角「用浏览器打开」或直接复制 SVG 矢量源码：';
   const row = document.createElement('div');
   row.className = 'ac-exp-actions';
   const dl = document.createElement('a');
   dl.href = blobUrl;
   dl.download = filename;
   dl.className = 'button primary';
   dl.textContent = '下载 SVG 矢量文件 ↗';
   const copyBtn = document.createElement('button');
   copyBtn.type = 'button';
   copyBtn.className = 'button';
   copyBtn.textContent = '复制 SVG 源码';
   copyBtn.onclick = async () => {
    try {
     await navigator.clipboard.writeText(svgText);
     copyBtn.textContent = '✓ 已复制 SVG 源码';
    } catch {
     const ta = document.createElement('textarea');
     ta.value = svgText; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
     copyBtn.textContent = '✓ 已复制 SVG 源码';
    }
   };
   row.append(dl, copyBtn);
   body.append(tip, row);
  }
  modal.hidden = false;
 }

 async function exportCloudFile(format) {
  if (format === 'pptx' || format === 'pdf' || format === 'zip') {
   status('云端免后端模式支持直接导出 SVG 矢量图与 2× 高清 PNG；原生可编辑 PPTX 请在本地运行「启动Agent工作台.cmd」导出。', true);
   return;
  }
  const cleanSvg = serializeCleanSvg();
  const safeName = (project.asset || 'architecture').replace(/[^a-zA-Z0-9_-]+/g, '_');
  if (format === 'svg') {
   const blob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
   const url = URL.createObjectURL(blob);
   const a = document.createElement('a');
   a.href = url; a.download = `${safeName}-academic.svg`; a.textContent = `下载矢量图 · ${a.download} ↗`;
   $('download-result').replaceChildren(a);
   a.click();
   if (window.innerWidth <= 900 || /MicroMessenger|HuaweiBrowser|HarmonyOS|Android/i.test(navigator.userAgent)) {
    showMobileExportModal({ title: `矢量图导出 (${Math.round(blob.size / 1024)} KB)`, svgText: cleanSvg, filename: a.download, blobUrl: url });
   }
   status(`已导出修改后的矢量 SVG（${Math.round(blob.size / 1024)} KB）。`);
   return;
  }
  if (format === 'png') {
   status('正在渲染 2× 高清 PNG…');
   const vb = svg.viewBox.baseVal;
   const outW = window.innerWidth <= 760 ? 1800 : 2400;
   const outH = Math.max(200, Math.round(outW * (vb.height / vb.width)));
   const svgBlob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
   const svgUrl = URL.createObjectURL(svgBlob);
   try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(Error('浏览器渲染 PNG 失败，请先导出 SVG。')); img.src = svgUrl; });
    const canvas = document.createElement('canvas');
    canvas.width = outW; canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, 0, 0, outW, outH);
    const pngDataUrl = canvas.toDataURL('image/png');
    const pngBlob = await new Promise(res => canvas.toBlob(res, 'image/png'));
    const pngUrl = pngBlob ? URL.createObjectURL(pngBlob) : pngDataUrl;
    const a = document.createElement('a');
    a.href = pngUrl; a.download = `${safeName}-academic-2x.png`; a.textContent = `下载高清 PNG · ${a.download} ↗`;
    $('download-result').replaceChildren(a);
    a.click();
    showMobileExportModal({ title: `2× 高清 PNG (${outW}×${outH})`, pngDataUrl, filename: a.download, blobUrl: pngUrl });
    status(`已生成 2× 高清 PNG（${outW}×${outH}，手机可直接长按图片保存到相册）。`);
   } finally {
    URL.revokeObjectURL(svgUrl);
   }
  }
 }

 /* ==================== Core SVG Style & Motion Application ==================== */
 function setSvgStyle(node, prop, val) {
  node.setAttribute(prop, String(val));
  const parts = (node.getAttribute('style') || '')
   .split(';')
   .filter(p => p.trim() && p.split(':', 1)[0].trim() !== prop);
  parts.push(`${prop}:${val}`);
  node.setAttribute('style', parts.join(';'));
 }

 function clearSvgFilter(node) {
  node.removeAttribute('filter');
  const style = node.getAttribute('style') || '';
  if (style) {
   const parts = style.split(';').filter(p => p.trim() && p.split(':', 1)[0].trim() !== 'filter');
   if (parts.length) node.setAttribute('style', parts.join(';'));
   else node.removeAttribute('style');
  }
 }

 function replaceText(node, value) {
  const first = node.querySelector('tspan');
  const target = first ? first.cloneNode(false) : node;
  node.replaceChildren();
  if (first) {
   target.removeAttribute('data-asset-key');
   node.append(target);
  }
  for (const e of [node, target]) {
   for (const a of ['x', 'y', 'dx', 'dy', 'rotate']) {
    if (e.hasAttribute(a)) e.setAttribute(a, e.getAttribute(a).trim().split(/[\s,]+/)[0]);
   }
   e.removeAttribute('textLength');
   e.removeAttribute('lengthAdjust');
  }
  target.textContent = value;
 }

 function applyNodeStyleEdits(node, e) {
  if (!e) return;
  const tag = node.tagName.toLowerCase();
  if (e.fill !== undefined) {
   setSvgStyle(node, 'fill', e.fill);
   if (tag === 'text') node.querySelectorAll('tspan').forEach(ch => setSvgStyle(ch, 'fill', e.fill));
  }
  if (e.stroke !== undefined) setSvgStyle(node, 'stroke', e.stroke);
  if (e.strokeWidth !== undefined) setSvgStyle(node, 'stroke-width', String(e.strokeWidth));
  if (e.strokeDasharray !== undefined) setSvgStyle(node, 'stroke-dasharray', e.strokeDasharray);
  if (e.opacity !== undefined) setSvgStyle(node, 'opacity', String(e.opacity));
  if (tag === 'text') {
   if (e.fontSize !== undefined) {
    setSvgStyle(node, 'font-size', `${e.fontSize}px`);
    node.querySelectorAll('tspan').forEach(ch => setSvgStyle(ch, 'font-size', `${e.fontSize}px`));
   }
   if (e.fontWeight !== undefined) {
    setSvgStyle(node, 'font-weight', e.fontWeight);
    node.querySelectorAll('tspan').forEach(ch => setSvgStyle(ch, 'font-weight', e.fontWeight));
   }
   if (e.fontFamily !== undefined) {
    setSvgStyle(node, 'font-family', e.fontFamily);
    node.querySelectorAll('tspan').forEach(ch => setSvgStyle(ch, 'font-family', e.fontFamily));
   }
  }
  if (e.hidden) setSvgStyle(node, 'display', 'none');
  if (e.removeFilter) clearSvgFilter(node);
 }

 function offsets() {
  const motion = project.motion;
  const world = (e, m) => [m[0] * (e.x || 0) + m[2] * (e.y || 0), m[1] * (e.x || 0) + m[3] * (e.y || 0)];
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const local = (v, m) => {
   const [a, b, c, d] = m, det = a * d - b * c;
   if (Math.abs(det) < 1e-12) return [0, 0];
   return [(d * v[0] - c * v[1]) / det, (-b * v[0] + a * v[1]) / det];
  };
  const vectors = Object.fromEntries(Object.entries(motion.objects).map(([k, v]) => [k, world(edits[k] || {}, v.matrix)]));
  const targets = new Map([[null, [0, 0]]]), clips = {};
  for (const g of motion.clips) {
   const vs = g.keys.map(k => vectors[k] || [0, 0]), v = vs[0] || [0, 0];
   const target = vs.every(w => Math.abs(w[0] - v[0]) + Math.abs(w[1] - v[1]) < 1e-7) ? v : [0, 0];
   targets.set(g.id, target);
   clips[g.id] = local(minus(target, targets.get(g.parent)), g.matrix);
  }
  return {
   clips,
   leaves: Object.fromEntries(Object.entries(motion.objects).map(([k, v]) => [k, local(minus(vectors[k], targets.get(v.clip)), v.matrix)]))
  };
 }

 function applyMotion() {
  const motion = offsets();
  for (const g of project.motion.clips) {
   const n = svg.querySelector(`[data-editor-clip-key="${g.id}"]`);
   if (!n) continue;
   const [x, y] = motion.clips[g.id];
   if (Math.abs(x) + Math.abs(y) > 1e-9) n.setAttribute('transform', `translate(${x},${y}) ${g.transform}`);
   else if (g.transform) n.setAttribute('transform', g.transform);
   else n.removeAttribute('transform');
  }
  for (const [key, base] of baseNodes) {
   const node = base.cloneNode(true), e = edits[key], [x, y] = motion.leaves[key] || [0, 0];
   if (Math.abs(x) + Math.abs(y) > 1e-9) node.setAttribute('transform', `translate(${x},${y}) ${base.getAttribute('transform') || ''}`);
   if (e?.text !== undefined) replaceText(node, e.text);
   applyNodeStyleEdits(node, e);
   nodes.get(key).replaceWith(node);
   nodes.set(key, node);
  }
 }

 function allApply() {
  applyMotion();
  drawSelection();
  properties();
  renderList();
  scheduleQA();
 }

 function selectedKeys() {
  const keys = new Set();
  for (const id of selected) {
   if ($('objects').checked) {
    if (nodes.has(id)) keys.add(id);
   } else {
    for (const k of project.modules.find(m => m.id === id)?.keys || []) keys.add(k);
   }
  }
  return [...keys];
 }

 function selectedUnits() {
  if (!project) return [];
  if ($('objects').checked) return [...selected].filter(id => nodes.has(id)).map(id => ({ id, keys: [id] }));
  return [...selected].map(id => project.modules.find(m => m.id === id)).filter(Boolean).map(m => ({ id: m.id, keys: m.keys }));
 }

 function groups() {
  if ($('objects').checked) {
   return [...nodes].map(([key, e]) => ({
    id: key,
    name: e.tagName === 'text' ? (e.textContent.trim() || '文字 ' + key) : `${e.tagName} · ${key}`,
    keys: [key]
   }));
  }
  return project.modules;
 }

 function renderList() {
  const query = $('filter').value.trim().toLowerCase();
  $('modules').replaceChildren();
  const list = groups();
  for (const m of list) {
   const haystack = (m.id + ' ' + m.name + ' ' + m.keys.join(' ') + ' ' + m.keys.map(k => nodes.get(k)?.textContent || '').join(' ')).toLowerCase();
   if (query && !haystack.includes(query)) continue;
   const b = document.createElement('button');
   b.dataset.module = m.id;
   const allHidden = m.keys.every(k => edits[k]?.hidden);
   b.classList.toggle('selected', selected.has(m.id));
   b.classList.toggle('ac-hidden-module', allHidden);
   b.setAttribute('aria-pressed', String(selected.has(m.id)));
   b.append(document.createTextNode(m.name));
   const s = document.createElement('span');
   s.textContent = `${m.keys.length} 个图元${allHidden ? ' · 已隐藏' : ''}`;
   b.append(s);
   b.onclick = e => select(m.id, e.shiftKey);
   $('modules').append(b);
  }
  $('module-count').textContent = list.length;
 }

 function select(id, add = false) {
  if (busy) return;
  if (add) {
   selected.has(id) ? selected.delete(id) : selected.add(id);
  } else if (!selected.has(id) || selected.size !== 1) {
   selected = new Set([id]);
  }
  renderList();
  drawSelection();
  properties();
  changed();
 }

 function box(e) {
  const b = e.getBBox();
  const m = svg.getScreenCTM().inverse().multiply(e.getScreenCTM());
  const p = [
   [b.x, b.y], [b.x + b.width, b.y],
   [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]
  ].map(a => new DOMPoint(...a).matrixTransform(m));
  return [
   Math.min(...p.map(q => q.x)),
   Math.min(...p.map(q => q.y)),
   Math.max(...p.map(q => q.x)),
   Math.max(...p.map(q => q.y))
  ];
 }

 function groupBox(keys) {
  const visible = keys.map(k => nodes.get(k)).filter(n => n && getComputedStyle(n).display !== 'none');
  if (!visible.length) return null;
  const boxes = visible.map(n => box(n));
  return [
   Math.min(...boxes.map(b => b[0])),
   Math.min(...boxes.map(b => b[1])),
   Math.max(...boxes.map(b => b[2])),
   Math.max(...boxes.map(b => b[3]))
  ];
 }

 function drawSelection() {
  if (!svg) return;
  overlay.replaceChildren();
  const keys = selectedKeys();
  if (!keys.length) {
   $('selection-info').style.color = '';
   $('selection-info').textContent = '点击模块选中 · Shift 多选 · 双击文字直接修改';
   return;
  }
  const bb = groupBox(keys);
  if (!bb) {
   $('selection-info').textContent = `${selected.size} 项（已隐藏）`;
   return;
  }
  const [x, y, r, b] = bb;
  const rect = document.createElementNS(NS, 'rect');
  for (const [k, v] of Object.entries({
   x, y, width: Math.max(r - x, 0.2), height: Math.max(b - y, 0.2),
   fill: 'rgba(0,134,158,0.05)', stroke: '#00869E', 'stroke-width': 2,
   'stroke-dasharray': '5 3', 'vector-effect': 'non-scaling-stroke'
  })) rect.setAttribute(k, v);
  const view = svg.viewBox.baseVal;
  const outside = x < view.x - 0.5 || y < view.y - 0.5 || r > view.x + view.width + 0.5 || b > view.y + view.height + 0.5;
  if (outside) {
   rect.setAttribute('stroke', '#E0583A');
   rect.setAttribute('fill', 'rgba(224,88,58,0.07)');
  }
  overlay.append(rect);
  $('selection-info').style.color = outside ? '#AF381E' : '';
  $('selection-info').textContent = (outside ? '超出画布，请调整位置 · ' : '') + `${selected.size} 项 · ${keys.length} 图元 · ${Math.round(r - x)} × ${Math.round(b - y)}`;
 }

 /* ==================== Color & WCAG Utilities ==================== */
 function rgbToHex(str) {
  if (!str) return null;
  const s = str.trim();
  if (/^#[a-fA-F0-9]{6}$/.test(s)) return s.toUpperCase();
  if (/^#[a-fA-F0-9]{3}$/.test(s)) return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toUpperCase();
  const m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (!m) return null;
  const h = n => Math.max(0, Math.min(255, Math.round(Number(n)))).toString(16).padStart(2, '0');
  return ('#' + h(m[1]) + h(m[2]) + h(m[3])).toUpperCase();
 }

 function parseRgb(str) {
  const hex = rgbToHex(str);
  if (!hex) return null;
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
 }

 function luminance([r, g, b]) {
  const lin = c => {
   const v = c / 255;
   return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
 }

 function contrastRatio(c1, c2) {
  const a = parseRgb(c1), b = parseRgb(c2);
  if (!a || !b) return 21;
  const l1 = luminance(a), l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
 }

 /* ==================== Properties & Style Panel ==================== */
 function syncStyleInputs(keys) {
  const firstShape = keys.map(k => nodes.get(k)).find(n => n && SHAPE_TAGS.has(n.tagName.toLowerCase()));
  const firstText = keys.map(k => nodes.get(k)).find(n => n && n.tagName.toLowerCase() === 'text');
  const sample = firstShape || firstText;
  if (!sample) return;
  const cs = getComputedStyle(sample);
  const fillHex = rgbToHex(cs.fill);
  const strokeHex = rgbToHex(cs.stroke);
  $('style-fill').value = cs.fill === 'none' ? 'none' : (fillHex || '');
  if (fillHex) $('style-fill-picker').value = fillHex.toLowerCase();
  $('style-stroke').value = cs.stroke === 'none' ? 'none' : (strokeHex || '');
  if (strokeHex) $('style-stroke-picker').value = strokeHex.toLowerCase();
  $('style-sw').value = parseFloat(cs.strokeWidth) ? Number(parseFloat(cs.strokeWidth).toFixed(2)) : '';
  $('style-opacity').value = cs.opacity ? Number(parseFloat(cs.opacity).toFixed(2)) : '1';
  $('style-dash').value = '';
  if (firstText) {
   const tcs = getComputedStyle(firstText);
   $('style-fs').value = parseFloat(tcs.fontSize) ? Number(parseFloat(tcs.fontSize).toFixed(1)) : '';
   $('style-fw').value = '';
   $('style-ff').value = '';
  } else {
   $('style-fs').value = '';
  }
  const allHidden = keys.every(k => edits[k]?.hidden);
  $('toggle-hidden').textContent = allHidden ? '取消隐藏' : '隐藏选中';
 }

 function properties() {
  const keys = selectedKeys();
  $('property-controls').hidden = !keys.length;
  $('property-hint').textContent = keys.length
   ? groups().filter(m => selected.has(m.id)).map(m => m.name).join(' / ')
   : '点击画布或左侧模块开始编辑。';
  $('labels').replaceChildren();
  if (!keys.length) return;
  syncStyleInputs(keys);
  for (const key of keys) {
   const n = nodes.get(key);
   if (!n || n.tagName.toLowerCase() !== 'text') continue;
   const label = document.createElement('label');
   const hasDash = FORBIDDEN_DASH_RE.test(n.textContent);
   FORBIDDEN_DASH_RE.lastIndex = 0;
   label.innerHTML = `<span style="display:flex;justify-content:space-between;align-items:center"><span>${key}</span>${hasDash ? '<span style="color:#AF381E;font-weight:700">含禁用破折号</span>' : ''}</span>`;
   const input = document.createElement('input');
   input.value = n.textContent;
   input.maxLength = 2000;
   input.dataset.labelKey = key;
   input.setAttribute('aria-label', '文字 ' + key);
   const row = document.createElement('div');
   row.style.cssText = 'display:flex;gap:4px;margin-top:5px';
   const btnApply = document.createElement('button');
   btnApply.type = 'button';
   btnApply.textContent = '应用';
   btnApply.onclick = () => {
    if (busy) return;
    const before = clone(edits);
    edits[key] = { ...edits[key], text: input.value };
    applyMotion();
    checkpoint(before);
    drawSelection();
    renderList();
    properties();
   };
   const makeSym = sym => {
    const sb = document.createElement('button');
    sb.type = 'button';
    sb.textContent = sym;
    sb.title = `插入 ${sym}`;
    sb.onclick = () => {
     const pos = input.selectionStart ?? input.value.length;
     input.value = input.value.slice(0, pos) + sym + input.value.slice(input.selectionEnd ?? pos);
     input.focus();
    };
    return sb;
   };
   input.onchange = () => btnApply.click();
   input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); btnApply.click(); } };
   row.append(btnApply, makeSym('↑'), makeSym('↓'));
   label.append(input, row);
   $('labels').append(label);
  }
 }

 /* ==================== Academic Presets & Recoloring ==================== */
 function currentPreset() {
  return presets.palettes.find(p => p.id === currentPresetId) || presets.palettes[0];
 }

 function renderPresetUI() {
  const sel = $('preset-select');
  sel.replaceChildren();
  for (const p of presets.palettes) {
   const o = document.createElement('option');
   o.value = p.id;
   o.textContent = p.name;
   sel.append(o);
  }
  sel.value = currentPresetId;
  const p = currentPreset();
  $('preset-subtitle').textContent = p.subtitle || '';
  const rb = $('role-buttons');
  rb.replaceChildren();
  for (const r of p.roles) {
   const b = document.createElement('button');
   b.type = 'button';
   b.className = 'ac-role-btn';
   b.title = `填充 ${r.fill} · 边框 ${r.stroke} · 文字 ${r.text}`;
   const chip = document.createElement('span');
   chip.className = 'ac-role-chip';
   chip.style.background = r.fill;
   chip.style.borderColor = r.stroke;
   if (r.strokeDasharray) chip.style.borderStyle = 'dashed';
   const lbl = document.createElement('span');
   lbl.textContent = r.name;
   b.append(chip, lbl);
   b.onclick = () => applyRoleToSelection(r);
   rb.append(b);
  }
  const lwp = $('lw-pills');
  lwp.replaceChildren();
  for (const item of presets.linewidth_pyramid || []) {
   const b = document.createElement('button');
   b.type = 'button';
   b.textContent = item.label;
   b.onclick = () => {
    $('style-sw').value = item.value;
    applyCustomStyles({ strokeWidth: item.value });
   };
   lwp.append(b);
  }
 }

 function applyRoleToSelection(role) {
  if (busy || !project) return;
  const keys = selectedKeys();
  if (!keys.length) return;
  const before = clone(edits);
  for (const key of keys) {
   const n = nodes.get(key);
   if (!n) continue;
   const tag = n.tagName.toLowerCase();
   const cur = { ...(edits[key] || {}) };
   if (tag === 'text') {
    cur.fill = role.text || '#1E293B';
   } else if (tag === 'line' || tag === 'polyline') {
    cur.stroke = role.stroke;
    if (role.strokeWidth) cur.strokeWidth = role.strokeWidth;
    if (role.strokeDasharray) cur.strokeDasharray = role.strokeDasharray;
   } else if (SHAPE_TAGS.has(tag)) {
    const cs = getComputedStyle(n);
    const isLineLikePath = tag === 'path' && (cs.fill === 'none' || cs.fill === 'rgba(0, 0, 0, 0)');
    if (isLineLikePath) {
     cur.stroke = role.stroke;
     if (role.strokeWidth) cur.strokeWidth = role.strokeWidth;
    } else {
     cur.fill = role.fill;
     cur.stroke = role.stroke;
     if (role.strokeWidth) cur.strokeWidth = role.strokeWidth;
     cur.strokeDasharray = role.strokeDasharray || 'none';
    }
   }
   edits[key] = cur;
  }
  allApply();
  checkpoint(before);
 }

 function applyCustomStyles(override = null) {
  if (busy || !project) return;
  const keys = selectedKeys();
  if (!keys.length) return;
  const before = clone(edits);
  const patch = override || {};
  if (!override) {
   const fill = $('style-fill').value.trim();
   const stroke = $('style-stroke').value.trim();
   const sw = $('style-sw').value.trim();
   const dash = $('style-dash').value;
   const fs = $('style-fs').value.trim();
   const fw = $('style-fw').value;
   const ff = $('style-ff').value;
   const op = $('style-opacity').value.trim();
   if (fill) patch.fill = fill;
   if (stroke) patch.stroke = stroke;
   if (sw !== '' && Number.isFinite(Number(sw))) patch.strokeWidth = Number(sw);
   if (dash) patch.strokeDasharray = dash;
   if (fs !== '' && Number.isFinite(Number(fs))) patch.fontSize = Number(fs);
   if (fw) patch.fontWeight = fw;
   if (ff) patch.fontFamily = ff;
   if (op !== '' && Number.isFinite(Number(op))) patch.opacity = Math.max(0, Math.min(1, Number(op)));
  }
  for (const key of keys) {
   const n = nodes.get(key);
   if (!n) continue;
   const tag = n.tagName.toLowerCase();
   const cur = { ...(edits[key] || {}) };
   for (const [k, v] of Object.entries(patch)) {
    if (['fontSize', 'fontWeight', 'fontFamily'].includes(k) && tag !== 'text') continue;
    cur[k] = v;
   }
   edits[key] = cur;
  }
  allApply();
  checkpoint(before);
 }

 function recolorWholeDiagram() {
  if (busy || !project) return;
  const p = currentPreset();
  const roles = p.roles.filter(r => r.id !== 'frame' && r.id !== 'subtle');
  const frameRole = p.roles.find(r => r.id === 'frame') || p.roles[p.roles.length - 1];
  const colorCounts = new Map();
  const shapeMeta = [];
  for (const [key, n] of nodes) {
   const tag = n.tagName.toLowerCase();
   if (!SHAPE_TAGS.has(tag)) continue;
   const cs = getComputedStyle(n);
   const fillHex = rgbToHex(cs.fill);
   const strokeHex = rgbToHex(cs.stroke);
   const bb = (() => { try { return box(n); } catch { return [0, 0, 0, 0]; } })();
   const area = (bb[2] - bb[0]) * (bb[3] - bb[1]);
   shapeMeta.push({ key, tag, fillHex, strokeHex, cs, area });
   if (fillHex && fillHex !== '#FFFFFF' && fillHex !== '#000000') {
    const rgb = parseRgb(fillHex);
    const sat = rgb ? Math.max(...rgb) - Math.min(...rgb) : 0;
    if (sat > 14) colorCounts.set(fillHex, (colorCounts.get(fillHex) || 0) + 1);
   }
  }
  const rankedColors = [...colorCounts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const colorMap = new Map();
  rankedColors.forEach((hex, idx) => colorMap.set(hex, roles[idx % roles.length]));
  const vb = svg.viewBox.baseVal;
  const canvasArea = vb.width * vb.height;
  const minCardArea = Math.max(25, canvasArea * 0.0005);
  const before = clone(edits);
  let touched = 0;
  for (const item of shapeMeta) {
   if (item.area > canvasArea * 0.85 || item.area < minCardArea) continue;
   const cur = { ...(edits[item.key] || {}) };
   if (item.fillHex && colorMap.has(item.fillHex)) {
    const role = colorMap.get(item.fillHex);
    cur.fill = role.fill;
    cur.stroke = role.stroke;
    if (parseFloat(item.cs.strokeWidth) > 0) cur.strokeWidth = Math.min(2.2, Math.max(0.8, role.strokeWidth || 1.4));
    cur.removeFilter = true;
    edits[item.key] = cur;
    touched++;
   } else if (item.fillHex && (item.fillHex === '#FFFFFF' || item.fillHex === '#F8F8F8' || item.fillHex === '#F5F5F5') && item.strokeHex && item.area > canvasArea * 0.04) {
    cur.fill = '#FFFFFF';
    cur.stroke = frameRole.stroke;
    cur.removeFilter = true;
    edits[item.key] = cur;
    touched++;
   }
  }
  for (const [key, n] of nodes) {
   if (n.tagName.toLowerCase() !== 'text') continue;
   const cs = getComputedStyle(n);
   const fillHex = rgbToHex(cs.fill);
   if (fillHex && luminance(parseRgb(fillHex)) > 0.55) {
    edits[key] = { ...(edits[key] || {}), fill: p.ink || '#1E293B' };
    touched++;
   }
  }
  if (!touched) {
   status('未检测到可重映射的彩色模块，可先选中单个模块并点击角色色卡。');
   return;
  }
  allApply();
  checkpoint(before);
  status(`已按「${p.name}」重映射 ${touched} 个图元（支持 Ctrl+Z 撤销）。`);
 }

 function flattenAcademicCleanup() {
  if (busy || !project) return;
  const p = currentPreset();
  const before = clone(edits);
  let fixed = 0;
  const vb = svg.viewBox.baseVal;
  const canvasArea = vb.width * vb.height;
  for (const [key, n] of nodes) {
   const cs = getComputedStyle(n);
   const cur = { ...(edits[key] || {}) };
   let dirtyNode = false;
   if ((n.getAttribute('filter') || (cs.filter && cs.filter !== 'none'))) {
    cur.removeFilter = true;
    dirtyNode = true;
   }
   const tag = n.tagName.toLowerCase();
   if (SHAPE_TAGS.has(tag)) {
    const fillHex = rgbToHex(cs.fill);
    const rgb = fillHex ? parseRgb(fillHex) : null;
    const bb = (() => { try { return box(n); } catch { return [0, 0, 0, 0]; } })();
    const area = (bb[2] - bb[0]) * (bb[3] - bb[1]);
    if (rgb && luminance(rgb) < 0.14 && area > canvasArea * 0.008 && area < canvasArea * 0.65) {
     cur.fill = p.roles[0].fill;
     cur.stroke = p.roles[0].stroke;
     cur.strokeWidth = 1.4;
     dirtyNode = true;
    }
   }
   if (dirtyNode) {
    edits[key] = cur;
    fixed++;
   }
  }
  if (!fixed) {
   status('当前图件已满足 Flat Academic 扁平学术规范，未检出重阴影或厚重暗砖。');
   return;
  }
  allApply();
  checkpoint(before);
  status(`已完成 Flat Academic 扁平净化，处理 ${fixed} 个图元（支持 Ctrl+Z 撤销）。`);
 }

 /* ==================== Movement, Alignment & Inline Edit ==================== */
 function move(dx, dy, keys = selectedKeys(), basis = edits) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw Error('位移必须为有效数字。');
  for (const key of keys) {
   const e = nodes.get(key);
   const m = svg.getScreenCTM().inverse().multiply(e.parentElement.getScreenCTM());
   const det = m.a * m.d - m.b * m.c;
   if (Math.abs(det) < 1e-12) throw Error('此对象变换不可逆。');
   const x = (m.d * dx - m.c * dy) / det + (basis[key]?.x || 0);
   const y = (-m.b * dx + m.a * dy) / det + (basis[key]?.y || 0);
   if (Math.abs(x) > 100000 || Math.abs(y) > 100000) throw Error('位移超出可编辑范围。');
   edits[key] = { ...basis[key], x, y };
  }
  applyMotion();
  drawSelection();
 }

 function alignSelection(mode) {
  const units = selectedUnits().map(u => ({ ...u, box: groupBox(u.keys) })).filter(u => u.box);
  if (units.length < 2) return;
  const before = clone(edits);
  const basis = clone(edits);
  if (mode === 'left') {
   const target = Math.min(...units.map(u => u.box[0]));
   for (const u of units) move(target - u.box[0], 0, u.keys, basis);
  } else if (mode === 'right') {
   const target = Math.max(...units.map(u => u.box[2]));
   for (const u of units) move(target - u.box[2], 0, u.keys, basis);
  } else if (mode === 'centerX') {
   const minX = Math.min(...units.map(u => u.box[0])), maxX = Math.max(...units.map(u => u.box[2]));
   const target = (minX + maxX) / 2;
   for (const u of units) move(target - (u.box[0] + u.box[2]) / 2, 0, u.keys, basis);
  } else if (mode === 'top') {
   const target = Math.min(...units.map(u => u.box[1]));
   for (const u of units) move(0, target - u.box[1], u.keys, basis);
  } else if (mode === 'bottom') {
   const target = Math.max(...units.map(u => u.box[3]));
   for (const u of units) move(0, target - u.box[3], u.keys, basis);
  } else if (mode === 'centerY') {
   const minY = Math.min(...units.map(u => u.box[1])), maxY = Math.max(...units.map(u => u.box[3]));
   const target = (minY + maxY) / 2;
   for (const u of units) move(0, target - (u.box[1] + u.box[3]) / 2, u.keys, basis);
  } else if (mode === 'distX' && units.length >= 3) {
   units.sort((a, b) => a.box[0] - b.box[0]);
   const totalW = units.reduce((s, u) => s + (u.box[2] - u.box[0]), 0);
   const span = units[units.length - 1].box[2] - units[0].box[0];
   const gap = (span - totalW) / (units.length - 1);
   let cursor = units[0].box[0];
   for (const u of units) {
    move(cursor - u.box[0], 0, u.keys, basis);
    cursor += (u.box[2] - u.box[0]) + gap;
   }
  } else if (mode === 'distY' && units.length >= 3) {
   units.sort((a, b) => a.box[1] - b.box[1]);
   const totalH = units.reduce((s, u) => s + (u.box[3] - u.box[1]), 0);
   const span = units[units.length - 1].box[3] - units[0].box[1];
   const gap = (span - totalH) / (units.length - 1);
   let cursor = units[0].box[1];
   for (const u of units) {
    move(0, cursor - u.box[1], u.keys, basis);
    cursor += (u.box[3] - u.box[1]) + gap;
   }
  }
  checkpoint(before);
  properties();
 }

 function openInlineTextEditor(textNode) {
  const key = textNode.getAttribute('data-asset-key');
  if (!key) return;
  document.querySelectorAll('.ac-inline-editor').forEach(el => el.remove());
  const vp = $('viewport');
  const vpRect = vp.getBoundingClientRect();
  const rect = textNode.getBoundingClientRect();
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'ac-inline-editor';
  input.value = textNode.textContent;
  input.style.left = `${Math.max(8, rect.left - vpRect.left + vp.scrollLeft - 6)}px`;
  input.style.top = `${Math.max(8, rect.top - vpRect.top + vp.scrollTop - 6)}px`;
  input.style.width = `${Math.max(150, Math.min(vp.clientWidth - 24, rect.width + 44))}px`;
  vp.append(input);
  input.focus();
  input.select();
  let done = false;
  const commit = saveIt => {
   if (done) return;
   done = true;
   const val = input.value;
   input.remove();
   if (saveIt && val !== textNode.textContent) {
    const before = clone(edits);
    edits[key] = { ...(edits[key] || {}), text: val };
    allApply();
    checkpoint(before);
   }
  };
  input.onkeydown = e => {
   if (e.key === 'Enter') { e.preventDefault(); commit(true); }
   else if (e.key === 'Escape') { e.preventDefault(); commit(false); }
  };
  input.onblur = () => commit(true);
 }

 /* ==================== Print Scale & Academic QA Gate ==================== */
 function activePrintWidthPt() {
  const id = $('print-profile').value;
  const found = (presets.print_profiles || []).find(p => p.id === id);
  return found?.width_pt || 515.5;
 }

 function effectiveFontPt(textNode, ptPerUnit) {
  const cs = getComputedStyle(textNode);
  const rawPx = parseFloat(cs.fontSize) || 10;
  try {
   const m = svg.getScreenCTM().inverse().multiply(textNode.getScreenCTM());
   const sy = Math.hypot(m.c, m.d) || 1;
   return rawPx * sy * ptPerUnit;
  } catch {
   return rawPx * ptPerUnit;
  }
 }

 let qaTimer = null;
 function scheduleQA() {
  clearTimeout(qaTimer);
  qaTimer = setTimeout(runAcademicQA, 120);
 }

 function focusObjectByKey(key) {
  if (!nodes.has(key)) return;
  if (!$('objects').checked) $('objects').checked = true;
  selected = new Set([key]);
  renderList();
  drawSelection();
  properties();
  changed();
  const node = nodes.get(key);
  if (node) {
   try { node.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }); } catch {}
  }
 }

 function runAcademicQA() {
  if (!svg || !project) return;
  const vb = svg.viewBox.baseVal;
  if (!vb || vb.width <= 0) return;
  const widthPt = activePrintWidthPt();
  const ptPerUnit = widthPt / vb.width;
  const heightPt = vb.height * ptPerUnit;
  const mmW = (widthPt * 25.4 / 72).toFixed(1);
  const mmH = (heightPt * 25.4 / 72).toFixed(1);

  const profileObj = (presets.print_profiles || []).find(p => p.id === $('print-profile').value);
  $('qa-basis-note').textContent = `当前按 ${profileObj?.width_pt ? profileObj.name : 'IEEE/CVPR 双栏 (7.16") 默认基准'} 计算物理字号（${mmW} × ${mmH} mm）。`;

  const bgShapes = [];
  for (const [key, n] of nodes) {
   const tag = n.tagName.toLowerCase();
   if (!SHAPE_TAGS.has(tag)) continue;
   const cs = getComputedStyle(n);
   if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
   const fillHex = rgbToHex(cs.fill);
   if (!fillHex) continue;
   try {
    const b = box(n);
    const area = (b[2] - b[0]) * (b[3] - b[1]);
    if (area > 4) bgShapes.push({ key, box: b, fill: fillHex, area });
   } catch {}
  }
  bgShapes.sort((a, b) => a.area - b.area);

  const issues = [];
  let textCount = 0, minPt = Infinity;
  let dashCount = 0, smallFontCount = 0, lowContrastCount = 0, shadowCount = 0;
  let englishChars = 0, cjkNodes = [];

  for (const [key, n] of nodes) {
   const cs = getComputedStyle(n);
   if (cs.display === 'none' || cs.visibility === 'hidden') continue;
   const tag = n.tagName.toLowerCase();

   if (n.getAttribute('filter') || (cs.filter && cs.filter !== 'none')) {
    shadowCount++;
    issues.push({
     severity: 'warn', type: 'shadow', key,
     title: `Anti-AI 阴影滤镜 · ${key}`,
     detail: '检出 SVG filter/drop-shadow，建议切换为 Flat Academic 扁平纯填 + 同色细描边。'
    });
   }

   if (tag !== 'text') continue;
   const txt = (n.textContent || '').trim();
   if (!txt) continue;
   textCount++;
   englishChars += (txt.match(/[A-Za-z]/g) || []).length;
   if (CJK_RE.test(txt)) cjkNodes.push({ key, txt });

   if (FORBIDDEN_DASH_RE.test(txt)) {
    FORBIDDEN_DASH_RE.lastIndex = 0;
    dashCount++;
    issues.push({
     severity: 'err', type: 'dash', key,
     title: `禁用破折号 · ${key}`,
     detail: `文字「${txt.slice(0, 48)}」含 -- / — / –，不符合零破折号规范。`
    });
   }

   const pt = effectiveFontPt(n, ptPerUnit);
   if (Number.isFinite(pt) && pt > 0) {
    if (pt < minPt) minPt = pt;
    if (pt < 6.5) {
     smallFontCount++;
     issues.push({
      severity: 'err', type: 'font', key, pt,
      title: `印刷字号过小 (${pt.toFixed(1)} pt) · ${key}`,
      detail: `「${txt.slice(0, 36)}」在当前栏宽缩印后低于 6.5 pt，投稿审稿易模糊。`
     });
    } else if (pt < 7.2) {
     smallFontCount++;
     issues.push({
      severity: 'warn', type: 'font', key, pt,
      title: `字号偏小 (${pt.toFixed(1)} pt) · ${key}`,
      detail: `「${txt.slice(0, 36)}」建议提升至 ≥ 7.2 pt 以保证印刷清晰度。`
     });
    }
   }

   try {
    const b = box(n);
    if (b[0] < vb.x - 0.5 || b[1] < vb.y - 0.5 || b[2] > vb.x + vb.width + 0.5 || b[3] > vb.y + vb.height + 0.5) {
     issues.push({
      severity: 'err', type: 'overflow', key,
      title: `文字越界 · ${key}`,
      detail: `「${txt.slice(0, 36)}」超出画布边界，导出 PDF/PPTX 会被裁切。`
     });
    }
    const m = svg.getScreenCTM().inverse().multiply(n.getScreenCTM());
    const sx = Math.hypot(m.a, m.b), sy = Math.hypot(m.c, m.d);
    const dot = Math.abs(m.a * m.c + m.b * m.d);
    if (sx > 1e-6 && sy > 1e-6 && (dot / (sx * sy) > 0.02 || Math.abs(sx - sy) / Math.max(sx, sy) > 0.05)) {
     issues.push({
      severity: 'err', type: 'pptx-skew', key,
      title: `PPTX 导出阻断风险 (斜切/非等比文字) · ${key}`,
      detail: `「${txt.slice(0, 32)}」含斜切或非均匀缩放变换，导出原生 PPTX 时可能报错。`
     });
    }
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    const host = bgShapes.find(s => cx >= s.box[0] && cx <= s.box[2] && cy >= s.box[1] && cy <= s.box[3]);
    const bgHex = host ? host.fill : '#FFFFFF';
    const textHex = rgbToHex(cs.fill) || '#000000';
    const cr = contrastRatio(textHex, bgHex);
    if (cr < 4.5) {
     lowContrastCount++;
     issues.push({
      severity: 'warn', type: 'contrast', key, cr, bgHex,
      title: `WCAG 对比度不足 (${cr.toFixed(2)}:1) · ${key}`,
      detail: `「${txt.slice(0, 30)}」字色 ${textHex} 与底色 ${bgHex} 对比度低于 4.5:1。`
     });
    }
   } catch {}
  }

  if (englishChars > 80 && cjkNodes.length > 0 && cjkNodes.length <= 8) {
   for (const item of cjkNodes) {
    issues.push({
     severity: 'warn', type: 'cjk', key: item.key,
     title: `英文图疑似残留中文 · ${item.key}`,
     detail: `「${item.txt.slice(0, 36)}」包含中文字符，投稿英文期刊前请确认。`
    });
   }
  }

  qaIssues = issues;
  const errCount = issues.filter(i => i.severity === 'err').length;
  const totalCount = issues.length;
  for (const bid of ['qa-badge', 'qa-badge-mobile']) {
   const badge = $(bid);
   if (badge) {
    badge.textContent = totalCount;
    badge.className = 'ac-badge' + (errCount ? ' err' : totalCount ? ' warn' : '');
   }
  }

  $('qa-min-pt').textContent = Number.isFinite(minPt) ? minPt.toFixed(1) : '—';
  $('qa-stat-font').className = 'ac-qa-stat ' + (!Number.isFinite(minPt) ? '' : minPt < 6.5 ? 'err' : minPt < 7.2 ? 'warn' : 'ok');
  $('qa-issue-count').textContent = totalCount;
  $('qa-stat-issues').className = 'ac-qa-stat ' + (errCount ? 'err' : totalCount ? 'warn' : 'ok');
  $('qa-text-count').textContent = textCount;

  $('qa-fix-dashes').disabled = !dashCount || busy;
  $('qa-fix-fonts').disabled = !smallFontCount || busy;
  $('qa-fix-contrast').disabled = !lowContrastCount || busy;
  $('qa-fix-shadows').disabled = !shadowCount || busy;

  const ruler = $('print-ruler');
  ruler.hidden = false;
  ruler.textContent = `${mmW}×${mmH}mm · 最小 ${Number.isFinite(minPt) ? minPt.toFixed(1) + 'pt' : '—'}`;
  $('foot-metrics').textContent = `VIEWBOX ${Math.round(vb.width)}×${Math.round(vb.height)} · QA ${totalCount === 0 ? 'ALL PASS' : totalCount + ' 项待核'}`;

  const list = $('qa-list');
  list.replaceChildren();
  if (!issues.length) {
   const ok = document.createElement('div');
   ok.className = 'ac-qa-item ok';
   ok.innerHTML = '<div class="ac-qa-item-head">✓ 全部顶刊出版门禁通过</div><div>零禁用破折号 · 印刷字号清晰 · WCAG 对比度达标 · 无阴影缺陷。</div>';
   list.append(ok);
   return;
  }
  for (const item of issues.slice(0, 45)) {
   const card = document.createElement('div');
   card.className = 'ac-qa-item ' + item.severity;
   const head = document.createElement('div');
   head.className = 'ac-qa-item-head';
   head.textContent = item.title;
   const body = document.createElement('div');
   body.textContent = item.detail;
   const actions = document.createElement('div');
   actions.className = 'ac-qa-item-actions';
   const locate = document.createElement('button');
   locate.type = 'button';
   locate.textContent = '定位选中';
   locate.onclick = () => focusObjectByKey(item.key);
   actions.append(locate);
   if (item.type === 'contrast') {
    const fix = document.createElement('button');
    fix.type = 'button';
    fix.textContent = '改为深墨 #1E293B';
    fix.onclick = () => {
     const before = clone(edits);
     edits[item.key] = { ...(edits[item.key] || {}), fill: '#1E293B' };
     allApply();
     checkpoint(before);
    };
    actions.append(fix);
   }
   card.append(head, body, actions);
   list.append(card);
  }
 }

 /* ==================== Pointer Drag, Touch Pan, Pinch-Zoom & Keyboard ==================== */
 function point(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 }

 // Multi-touch pinch-to-zoom & single-finger blank-area pan for Android / HarmonyOS / iOS
 const activeTouches = new Map();
 let pinch = null;

 $('viewport').addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') {
   activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
   if (activeTouches.size === 2) {
    if (drag) finishDrag(true);
    pan = null;
    const [p1, p2] = [...activeTouches.values()];
    pinch = { dist: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1, startZoom: zoom };
    return;
   }
  }
  const hitAsset = e.target.closest && e.target.closest('[data-asset-key]');
  if (spaceDown || e.button === 1 || (e.pointerType === 'touch' && !hitAsset)) {
   e.preventDefault();
   pan = { pointer: e.pointerId, sx: e.clientX, sy: e.clientY, sl: $('viewport').scrollLeft, st: $('viewport').scrollTop };
   try { $('viewport').setPointerCapture(e.pointerId); } catch {}
   $('viewport').style.cursor = 'grabbing';
  }
 });
 $('viewport').addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' && activeTouches.has(e.pointerId)) {
   activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
   if (pinch && activeTouches.size === 2) {
    e.preventDefault();
    const [p1, p2] = [...activeTouches.values()];
    const curDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (curDist > 10) setZoom(pinch.startZoom * (curDist / pinch.dist));
    return;
   }
  }
  if (!pan || pan.pointer !== e.pointerId) return;
  $('viewport').scrollLeft = pan.sl - (e.clientX - pan.sx);
  $('viewport').scrollTop = pan.st - (e.clientY - pan.sy);
 });
 const endPan = e => {
  if (e && e.pointerType === 'touch') {
   activeTouches.delete(e.pointerId);
   if (activeTouches.size < 2) pinch = null;
  }
  if (!pan || (e && pan.pointer !== e.pointerId)) return;
  pan = null;
  $('viewport').style.cursor = spaceDown ? 'grab' : '';
 };
 $('viewport').addEventListener('pointerup', endPan);
 $('viewport').addEventListener('pointercancel', endPan);

 $('viewport').addEventListener('wheel', e => {
  if (!svg || !(e.ctrlKey || e.metaKey)) return;
  e.preventDefault();
  setZoom(zoom * (e.deltaY < 0 ? 1.14 : 1 / 1.14));
 }, { passive: false });

 $('drawing').addEventListener('dblclick', e => {
  if (busy || !svg) return;
  const node = e.target.closest('text[data-asset-key]');
  if (!node) return;
  e.preventDefault();
  openInlineTextEditor(node);
 });

 $('drawing').addEventListener('pointerdown', e => {
  if (busy || !svg || e.button !== 0 || spaceDown || pinch || activeTouches.size >= 2) return;
  const node = e.target.closest('[data-asset-key]');
  if (!node) return;
  const key = node.getAttribute('data-asset-key');
  const id = $('objects').checked ? key : owner.get(key);
  if (!id) return;
  e.preventDefault();
  if (e.shiftKey) { select(id, true); return; }
  if (!selected.has(id)) select(id);
  const isTouch = e.pointerType === 'touch';
  drag = {
   pointer: e.pointerId,
   start: point(e),
   startClient: { x: e.clientX, y: e.clientY },
   moved: !isTouch,
   isTouch,
   before: clone(edits),
   keys: selectedKeys()
  };
  try { $('drawing').setPointerCapture(e.pointerId); } catch {}
  $('drawing').classList.add('dragging');
 });

 $('drawing').addEventListener('pointermove', e => {
  if (!drag || drag.pointer !== e.pointerId || pinch) return;
  if (!drag.moved) {
   const dist = Math.hypot(e.clientX - drag.startClient.x, e.clientY - drag.startClient.y);
   if (dist < 8) return;
   drag.moved = true;
  }
  const p = point(e);
  let dx = p.x - drag.start.x;
  let dy = p.y - drag.start.y;
  if ($('snap-grid').checked) {
   dx = Math.round(dx / 4) * 4;
   dy = Math.round(dy / 4) * 4;
  }
  try { move(dx, dy, drag.keys, drag.before); }
  catch (err) { status(err.message, true); }
 });

 function finishDrag(cancel = false) {
  if (!drag) return;
  const d = drag;
  drag = null;
  $('drawing').classList.remove('dragging');
  try { if ($('drawing').hasPointerCapture(d.pointer)) $('drawing').releasePointerCapture(d.pointer); } catch {}
  if (cancel) { edits = d.before; allApply(); }
  else if (d.moved) { checkpoint(d.before); properties(); }
 }

 $('drawing').addEventListener('pointerup', () => finishDrag());
 $('drawing').addEventListener('pointercancel', () => finishDrag(true));
 $('drawing').addEventListener('lostpointercapture', () => finishDrag(true));

 function setZoom(value) {
  if (!svg) return;
  zoom = Math.max(0.15, Math.min(5, value));
  const v = svg.viewBox.baseVal;
  const profileId = $('print-profile').value;
  const prof = (presets.print_profiles || []).find(p => p.id === profileId);
  const pad = window.innerWidth <= 820 ? 24 : 72;
  if (prof?.width_pt) {
   const targetPx = prof.width_pt * (96 / 72);
   $('drawing').style.width = `${targetPx * zoom}px`;
   $('drawing').style.height = `${targetPx * (v.height / v.width) * zoom}px`;
  } else {
   const w = Math.max(180, $('viewport').clientWidth - pad);
   const h = Math.max(140, $('viewport').clientHeight - pad);
   const base = Math.min(w / v.width, h / v.height);
   $('drawing').style.width = `${v.width * base * zoom}px`;
   $('drawing').style.height = `${v.height * base * zoom}px`;
  }
  $('zoom-label').textContent = Math.round(zoom * 100) + '%';
  drawSelection();
 }

 /* ==================== Project Mount, Import, Save & Export ==================== */
 async function listProjects() {
  $('projects').replaceChildren();
  if (cloudMode) {
   const items = readCloudStore();
   if (!items.length) {
    const empty = document.createElement('small');
    empty.textContent = '浏览器本地草稿为空；点击「保存」可暂存到本机浏览器。';
    $('projects').append(empty);
    return;
   }
   for (const p of items) {
    const b = document.createElement('button');
    b.textContent = p.name + ' · v' + (p.revision || 1);
    if (project && project.id === p.id) b.classList.add('selected');
    b.onclick = () => {
     if (busy) return;
     if (dirty() && !confirm('当前修改尚未保存。放弃修改并打开此草稿？')) return;
     work(async () => {
      if (p.customSvg) {
       const { root, structure } = sanitizeCustomSvgClient(p.customSvg);
       const { modules } = normalizeSvgClient(root, structure);
       mount({ id: p.id, name: p.name, asset: 'CUSTOM-SVG', revision: p.revision || 1, edits: p.edits || {}, svg: new XMLSerializer().serializeToString(root), modules, motion: null, customSvg: p.customSvg });
      } else {
       await openCloudAsset(p.asset, p.edits || {}, p.name, p.id);
      }
     });
    };
    $('projects').append(b);
   }
   return;
  }
  const d = await api('architecture/projects');
  for (const p of d.items) {
   const b = document.createElement('button');
   b.textContent = p.name + ' · v' + p.revision;
   if (project && project.id === p.id) b.classList.add('selected');
   b.onclick = () => {
    if (busy) return;
    if (dirty() && !confirm('当前修改尚未保存。放弃修改并打开此项目？')) return;
    work(async () => mount(await api('architecture/projects/' + p.id)));
   };
   $('projects').append(b);
  }
 }

 function mount(p) {
  project = p;
  edits = clone(p.edits || {});
  saved = signature();
  undo = [];
  redo = [];
  selected.clear();
  nodes.clear();
  baseNodes.clear();
  owner.clear();
  $('drawing').replaceChildren();
  const parsed = new DOMParser().parseFromString(p.svg, 'image/svg+xml');
  if (parsed.querySelector('parsererror')) throw Error('SVG 文件无法解析。');
  svg = document.importNode(parsed.documentElement, true);
  $('drawing').append(svg);
  if (!project.motion) {
   project.motion = computeMotionFromMountedSvg(svg);
  }
  for (const n of svg.querySelectorAll('[data-asset-key]')) {
   const k = n.getAttribute('data-asset-key');
   nodes.set(k, n);
   baseNodes.set(k, n.cloneNode(true));
  }
  for (const m of p.modules) for (const k of m.keys) owner.set(k, m.id);
  overlay = document.createElementNS(NS, 'g');
  overlay.setAttribute('pointer-events', 'none');
  overlay.dataset.editorOverlay = 'true';
  svg.append(overlay);
  $('empty').hidden = true;
  $('project-title').textContent = p.name;
  $('download-result').replaceChildren();
  if (!cloudMode) {
   history.replaceState(null, '', (embedded ? '?embed=1&' : '?') + 'project=' + p.id);
  } else if (p.asset && p.asset !== 'CUSTOM-SVG') {
   history.replaceState(null, '', '?asset=' + encodeURIComponent(p.asset));
  }
  allApply();
  setZoom(1);
  changed();
  document.fonts.ready.then(() => { drawSelection(); runAcademicQA(); });
 }

 async function importLocalSvgFile(file) {
  if (!file) return;
  if (!file.name.toLowerCase().endsWith('.svg') && file.type !== 'image/svg+xml') {
   throw Error('请选择 .svg 矢量架构图文件。');
  }
  const text = await file.text();
  if (cloudMode) {
   const { root, structure } = sanitizeCustomSvgClient(text);
   const { modules } = normalizeSvgClient(root, structure);
   if (!modules.length) throw Error('该 SVG 未包含可编辑图元。');
   const name = file.name.replace(/\.svg$/i, '') || '自定义论文架构图';
   const p = {
    id: 'cloud-custom-' + Date.now().toString(36),
    name,
    asset: 'CUSTOM-SVG',
    revision: 1,
    edits: {},
    svg: new XMLSerializer().serializeToString(root),
    customSvg: text,
    modules,
    motion: null
   };
   mount(p);
   status(`已在浏览器本地导入「${name}」（共 ${modules.length} 个模块，文件不上传服务器）。`);
   return;
  }
  status(`正在导入「${file.name}」并建立模块索引…`);
  const created = await api('architecture/projects/import-svg', { name: file.name, svg: text });
  mount(created);
  await listProjects();
  status(`已导入自定义架构图「${created.name}」（共 ${created.modules.length} 个模块）。`);
 }

 async function save() {
  if (!dirty()) return;
  if (cloudMode) {
   const items = readCloudStore().filter(x => x.id !== project.id);
   project.revision = (project.revision || 1) + 1;
   const snapshot = clone(edits);
   items.unshift({
    id: project.id,
    name: project.name,
    asset: project.asset,
    revision: project.revision,
    edits: snapshot,
    customSvg: project.customSvg || null,
    updatedAt: Date.now()
   });
   writeCloudStore(items);
   saved = JSON.stringify(snapshot);
   await listProjects();
   changed();
   status(`已保存至本机浏览器草稿（版本 ${project.revision}）。`);
   return;
  }
  status('正在保存新版本…');
  const snapshot = clone(edits);
  const result = await api('architecture/projects/' + project.id + '/save', { base_revision: project.revision, edits: snapshot });
  project.revision = result.revision;
  saved = JSON.stringify(snapshot);
  if (embedded) parent.postMessage({ vividArchitecture: true, type: 'saved', revision: result.revision }, location.origin);
  await listProjects();
  changed();
 }

 /* ==================== Event Bindings ==================== */
 $('zoom-in').onclick = () => setZoom(zoom * 1.2);
 $('zoom-out').onclick = () => setZoom(zoom / 1.2);
 $('fit').onclick = () => { $('print-profile').value = 'free'; setZoom(1); runAcademicQA(); };
 $('print-profile').onchange = () => { setZoom(1); runAcademicQA(); };
 $('vision-sim').onchange = () => {
  const mode = $('vision-sim').value;
  $('drawing').style.filter = mode === 'normal' ? '' : `url(#ac-cvd-${mode})`;
 };
 window.addEventListener('resize', () => setZoom(zoom));

 function historyMove(from, to) {
  if (busy || !from.length) return;
  to.push(clone(edits));
  edits = from.pop();
  allApply();
  changed();
 }
 $('undo').onclick = () => historyMove(undo, redo);
 $('redo').onclick = () => historyMove(redo, undo);
 $('move').onclick = () => {
  if (busy) return;
  const before = clone(edits);
  try { move(Number($('dx').value), Number($('dy').value)); checkpoint(before); }
  catch (e) { edits = before; allApply(); status(e.message, true); }
 };

 $('objects').onchange = () => {
  selected.clear();
  if (project) { renderList(); drawSelection(); properties(); buttons(); }
 };
 $('filter').oninput = () => project && renderList();

 document.querySelectorAll('#align-bar button').forEach(b => {
  b.onclick = () => alignSelection(b.dataset.align);
 });

 document.querySelectorAll('[data-demo-asset]').forEach(b => {
  b.onclick = () => work(async () => {
   if (cloudMode) await openCloudAsset(b.dataset.demoAsset);
   else { mount(await api('architecture/projects', { asset: b.dataset.demoAsset })); await listProjects(); }
  });
 });

 // Desktop Inspector tabs + Mobile Drawer tabs
 function switchTab(tab) {
  const isProps = tab === 'props';
  $('tab-btn-props').classList.toggle('active', isProps);
  $('tab-btn-props').setAttribute('aria-selected', String(isProps));
  $('tab-btn-qa').classList.toggle('active', !isProps);
  $('tab-btn-qa').setAttribute('aria-selected', String(!isProps));
  $('panel-props').hidden = !isProps;
  $('panel-qa').hidden = isProps;
  if (!isProps) runAcademicQA();
 }
 $('tab-btn-props').onclick = () => switchTab('props');
 $('tab-btn-qa').onclick = () => switchTab('qa');

 const editorGrid = document.querySelector('.editor-grid');
 document.querySelectorAll('[data-mobile-tab]').forEach(btn => {
  btn.onclick = () => {
   const pane = btn.dataset.mobileTab;
   document.querySelectorAll('[data-mobile-tab]').forEach(x => x.classList.toggle('active', x === btn));
   if (editorGrid) editorGrid.dataset.mobilePane = pane;
   if (pane === 'props') switchTab('props');
   else if (pane === 'qa') switchTab('qa');
  };
 });

 $('preset-select').onchange = () => { currentPresetId = $('preset-select').value; renderPresetUI(); };
 $('recolor-all').onclick = recolorWholeDiagram;
 $('flatten-ai').onclick = flattenAcademicCleanup;
 $('style-fill-picker').oninput = e => { $('style-fill').value = e.target.value.toUpperCase(); };
 $('style-stroke-picker').oninput = e => { $('style-stroke').value = e.target.value.toUpperCase(); };
 $('apply-style').onclick = () => applyCustomStyles(null);
 $('reset-style-sel').onclick = () => {
  const keys = selectedKeys();
  if (!keys.length) return;
  const before = clone(edits);
  for (const k of keys) {
   if (!edits[k]) continue;
   const keep = {};
   if (edits[k].x) keep.x = edits[k].x;
   if (edits[k].y) keep.y = edits[k].y;
   if (edits[k].text !== undefined) keep.text = edits[k].text;
   if (Object.keys(keep).length) edits[k] = keep;
   else delete edits[k];
  }
  allApply();
  checkpoint(before);
 };
 $('toggle-hidden').onclick = () => {
  const keys = selectedKeys();
  if (!keys.length) return;
  const before = clone(edits);
  const allHidden = keys.every(k => edits[k]?.hidden);
  for (const k of keys) edits[k] = { ...(edits[k] || {}), hidden: !allHidden };
  allApply();
  checkpoint(before);
 };

 $('qa-fix-dashes').onclick = () => {
  const before = clone(edits);
  let count = 0;
  for (const [key, n] of nodes) {
   if (n.tagName.toLowerCase() !== 'text') continue;
   const raw = n.textContent || '';
   if (!FORBIDDEN_DASH_RE.test(raw)) continue;
   FORBIDDEN_DASH_RE.lastIndex = 0;
   const cleaned = raw.replace(/\s*(---|--|\u2014|\u2013)\s*/g, (m, g, offset, full) => {
    const prev = full[offset - 1] || '', next = full[offset + m.length] || '';
    if (/\d/.test(prev) && /\d/.test(next)) return ' to ';
    return ': ';
   }).replace(/\s{2,}/g, ' ').trim();
   edits[key] = { ...(edits[key] || {}), text: cleaned };
   count++;
  }
  if (count) { allApply(); checkpoint(before); status(`已清理 ${count} 处禁用破折号（可撤销）。`); }
 };

 $('qa-fix-fonts').onclick = () => {
  const targetPt = 7.4;
  const before = clone(edits);
  let count = 0;
  for (const item of qaIssues) {
   if (item.type !== 'font' || !item.pt || item.pt >= targetPt) continue;
   const n = nodes.get(item.key);
   if (!n) continue;
   const curPx = parseFloat(getComputedStyle(n).fontSize) || 10;
   const nextPx = Number((curPx * (targetPt / item.pt)).toFixed(1));
   edits[item.key] = { ...(edits[item.key] || {}), fontSize: Math.min(80, Math.max(nextPx, curPx + 0.5)) };
   count++;
  }
  if (count) { allApply(); checkpoint(before); status(`已提升 ${count} 处过小文字至印刷 ≥7.4 pt（请检查框内边距，可撤销）。`); }
 };

 $('qa-fix-contrast').onclick = () => {
  const before = clone(edits);
  let count = 0;
  for (const item of qaIssues) {
   if (item.type !== 'contrast') continue;
   const bgLum = item.bgHex && parseRgb(item.bgHex) ? luminance(parseRgb(item.bgHex)) : 1;
   edits[item.key] = { ...(edits[item.key] || {}), fill: bgLum > 0.35 ? '#1E293B' : '#FFFFFF' };
   count++;
  }
  if (count) { allApply(); checkpoint(before); status(`已校准 ${count} 处文字对比度至 WCAG 达标色（可撤销）。`); }
 };

 $('qa-fix-shadows').onclick = flattenAcademicCleanup;

 $('rename-project').onclick = () => work(async () => {
  if (!project) return;
  const next = prompt('请输入新的项目名称：', project.name);
  if (!next || !next.trim() || next.trim() === project.name) return;
  if (cloudMode) {
   project.name = next.trim();
   $('project-title').textContent = project.name;
   const items = readCloudStore();
   const hit = items.find(x => x.id === project.id);
   if (hit) { hit.name = project.name; writeCloudStore(items); await listProjects(); }
   status('项目名称已更新。');
   return;
  }
  const r = await api('architecture/projects/' + project.id + '/rename', { name: next.trim() });
  project.name = r.name;
  $('project-title').textContent = r.name;
  await listProjects();
  status('项目名称已更新。');
 });

 $('import-svg-input').onchange = e => work(async () => {
  const file = e.target.files[0];
  e.target.value = '';
  await importLocalSvgFile(file);
 });
 $('empty-import-svg').onclick = () => $('import-svg-input').click();

 for (const zone of [$('import-svg-drop'), $('viewport')]) {
  zone.addEventListener('dragover', e => {
   if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); $('import-svg-drop').classList.add('dragover'); }
  });
  zone.addEventListener('dragleave', () => $('import-svg-drop').classList.remove('dragover'));
  zone.addEventListener('drop', e => {
   $('import-svg-drop').classList.remove('dragover');
   const file = e.dataTransfer?.files?.[0];
   if (!file) return;
   e.preventDefault();
   work(() => importLocalSvgFile(file));
  });
 }

 document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
   spaceDown = true;
   $('viewport').style.cursor = 'grab';
  }
  if (e.key === 'Escape' && drag) { finishDrag(true); return; }
  if (busy || !project || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); $('save').click(); return; }
  if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
   e.preventDefault();
   (e.key.toLowerCase() === 'y' || e.shiftKey ? $('redo') : $('undo')).click();
   return;
  }
  const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (delta && selected.size) {
   e.preventDefault();
   const before = clone(edits);
   move(...delta.map(n => n * (e.shiftKey ? 10 : 1)));
   checkpoint(before);
  }
 });
 document.addEventListener('keyup', e => {
  if (e.code === 'Space') { spaceDown = false; if (!pan) $('viewport').style.cursor = ''; }
 });

 $('save').onclick = () => work(save);
 $('export').onclick = () => work(async () => {
  if (cloudMode) {
   await exportCloudFile($('format').value);
   return;
  }
  await save();
  status('正在导出当前版本，请稍候…');
  const format = $('format').value;
  const d = await api('architecture/projects/' + project.id + '/export', { revision: project.revision, format });
  const a = document.createElement('a');
  a.href = d.url;
  a.download = 'figure.' + format;
  a.textContent = `下载版本 ${d.revision} · ${format.toUpperCase()} ↗`;
  $('download-result').replaceChildren(a);
  a.click();
  status(`版本 ${d.revision} 已导出${format === 'pptx' ? '；跨电脑展示建议选 PPTX + 字体包' : ''}。`);
 });

 $('backup').onclick = () => {
  if (!project) return;
  const blob = new Blob([JSON.stringify({
   schema: 'vivid-architecture-edits-v1', project: project.id,
   asset: project.asset, base_revision: project.revision, edits
  }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = project.asset + '-edits.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
 };

 $('restore').onchange = () => work(async () => {
  const file = $('restore').files[0];
  try {
   if (!file) return;
   if (file.size > 2 * 1024 * 1024) throw Error('备份文件过大。');
   const d = JSON.parse(await file.text());
   if (d.schema !== 'vivid-architecture-edits-v1' || !d.edits || typeof d.edits !== 'object' || Array.isArray(d.edits)) {
    throw Error('请选择有效的编辑备份文件。');
   }
   if (!cloudMode && d.project !== project.id) throw Error('请选择当前项目的编辑备份。');
   for (const [k, e] of Object.entries(d.edits)) {
    if (!nodes.has(k) || !e || typeof e !== 'object' || Object.keys(e).some(a => !ALLOWED_EDIT_KEYS.has(a))) {
     throw Error('备份包含无效对象编辑。');
    }
   }
   const before = clone(edits);
   edits = clone(d.edits);
   allApply();
   checkpoint(before);
  } finally { $('restore').value = ''; }
 });

 window.VividArchitectureBridge = {
  snapshot: () => project ? { id: project.id, revision: project.revision, dirty: dirty(), selected: [...selected], mode: $('objects').checked ? 'object' : 'module' } : null,
  clearSelection: () => { selected.clear(); renderList(); drawSelection(); properties(); changed(); },
  flush: async () => {
   if (!project || busy) throw Error('编辑器正在载入或导出，请稍后重试。');
   document.activeElement?.blur();
   busy = true; buttons();
   try { await save(); } finally { busy = false; buttons(); }
  }
 };

 const agentLink = $('architecture-agent-link');
 if (agentLink) agentLink.onclick = e => {
  if (cloudMode) return;
  e.preventDefault();
  work(async () => {
   document.activeElement?.blur();
   await save();
   location.href = 'architecture-agent.html' + (project ? '?project=' + project.id : '');
  });
 };

 window.addEventListener('beforeunload', e => {
  if (dirty()) { e.preventDefault(); e.returnValue = ''; }
 });

 async function probeLocalBackend() {
  if (document.body.classList.contains('cloud-static-mode') || location.protocol === 'file:') return null;
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), 1400);
  try {
   const r = await fetch('/api/health', { signal: ctrl.signal });
   if (!r.ok) return null;
   const d = await r.json();
   return d && d.architecture_editor ? d : null;
  } catch { return null; }
  finally { clearTimeout(tid); }
 }

 work(async () => {
  const health = await probeLocalBackend();
  const q = new URLSearchParams(location.search);
  if (health) {
   cloudMode = false;
   token = (await api('bootstrap')).token;
   try {
    presets = await api('architecture/academic-presets');
    if (presets.palettes?.length) currentPresetId = presets.palettes[0].id;
   } catch {}
   renderPresetUI();
   await listProjects();
   if (q.has('project')) {
    mount(await api('architecture/projects/' + q.get('project')));
   } else if (q.has('asset')) {
    status('正在创建独立工作副本…');
    mount(await api('architecture/projects', { asset: q.get('asset') }));
    await listProjects();
   } else {
    status('选择左侧已保存项目、从图库打开资源，或直接拖入本地论文 SVG。');
   }
  } else {
   // Seamless Client-Side Cloud Studio Mode (GitHub Pages / Static Hosting / Mobile)
   cloudMode = true;
   document.body.classList.add('cloud-static-mode');
   const pill = $('runtime-mode-pill');
   if (pill) pill.textContent = 'CLOUD / STUDIO';
   // Keep SVG & 2x PNG as primary export options in static cloud mode
   const fmt = $('format');
   if (fmt) {
    fmt.innerHTML = '<option value="svg">SVG 矢量图</option><option value="png">PNG 高清图 (2×)</option><option value="pptx">PPTX (需本地版)</option>';
   }
   presets = DEFAULT_PRESETS;
   currentPresetId = presets.palettes[0].id;
   renderPresetUI();
   await listProjects();
   const targetAsset = q.get('asset') || 'PA-001';
   await openCloudAsset(targetAsset);
   status(`云端精修模式已就绪（已载入 ${targetAsset}）· 支持一键换肤、改字、色盲校验与导出 PNG/SVG。`);
  }
 });
})();
