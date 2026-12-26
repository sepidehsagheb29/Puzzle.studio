import { useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, RoundedBox, Text } from '@react-three/drei';
import { Box, Camera, Check, ChevronDown, Download, Eye, Instagram, Layers3, Maximize2, Phone, RotateCcw, Save, SlidersHorizontal, Sparkles, Square, Ruler, FileImage, FileJson, PanelTop, Plus, Minus } from 'lucide-react';
import * as THREE from 'three';

type Vec3 = [number, number, number];
type ColorOption = { name: string; hex: string; group: string };
const colors: ColorOption[] = [
  { name: 'سفید صدفی', hex: '#eeeae0', group: 'روشن' }, { name: 'کرم گرم', hex: '#d9cdbb', group: 'روشن' }, { name: 'کشمیر', hex: '#c9bba5', group: 'خنثی' }, { name: 'گریژ', hex: '#aaa398', group: 'خنثی' }, { name: 'موشروم', hex: '#a69a89', group: 'خنثی' }, { name: 'سبز سیج', hex: '#a2a98e', group: 'سبز' }, { name: 'زیتونی', hex: '#69734f', group: 'سبز' }, { name: 'سبز جنگلی', hex: '#435342', group: 'سبز' }, { name: 'آبی نفتی', hex: '#405b60', group: 'خاص' }, { name: 'گردویی', hex: '#79583e', group: 'چوب' }, { name: 'بلوط روشن', hex: '#c5a77e', group: 'چوب' }, { name: 'بلوط دودی', hex: '#806b56', group: 'چوب' }, { name: 'ذغالی', hex: '#424342', group: 'تیره' }, { name: 'مشکی مات', hex: '#252724', group: 'تیره' },
];
const layouts = ['L شکل', 'U شکل', 'خطی', 'جزیره‌دار'];
const styles = ['مدرن', 'مینیمال', 'نئوکلاسیک', 'ژاپندی', 'مدرن لوکس', 'معاصر گرم'];
const doorStyles = ['فلت', 'شیکر', 'فریم‌دار', 'شیاردار', 'فلووتد', 'بدون دستگیره'];
const materials = [{ name: 'MDF مات', rough: .82, metal: .01 }, { name: 'سوپرمات', rough: .94, metal: 0 }, { name: 'هایگلاس', rough: .18, metal: .08 }, { name: 'روکش چوب', rough: .65, metal: 0 }, { name: 'PET', rough: .35, metal: .02 }];

function Part({ position, size, color, roughness = .72, radius = 0, metalness = 0 }: { position: Vec3; size: Vec3; color: string; roughness?: number; radius?: number; metalness?: number }) {
  const material = <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />;
  return <mesh position={position} castShadow receiveShadow>
    {radius > 0 ? <RoundedBox args={size} radius={radius} smoothness={3}>{material}</RoundedBox> : <boxGeometry args={size} />}
    {radius <= 0 && material}
  </mesh>;
}

function Handle({ position, horizontal = false, finish = '#b7a17b' }: { position: Vec3; horizontal?: boolean; finish?: string }) {
  return <group position={position}>
    <Part position={[0, 0, 0]} size={horizontal ? [.22, .025, .025] : [.025, .22, .025]} color={finish} roughness={.24} metalness={.82} radius={.01} />
    <Part position={horizontal ? [-.085, 0, .012] : [0, -.085, .012]} size={[.025, .025, .045]} color={finish} roughness={.24} metalness={.82} radius={.008} />
    <Part position={horizontal ? [.085, 0, .012] : [0, .085, .012]} size={[.025, .025, .045]} color={finish} roughness={.24} metalness={.82} radius={.008} />
  </group>;
}

function Door({ position, width, height, color, style, handleFinish, handleless = false, glass = false }: { position: Vec3; width: number; height: number; color: string; style: string; handleFinish: string; handleless?: boolean; glass?: boolean }) {
  const depth = .045;
  return <group position={position}>
    <Part position={[0, 0, 0]} size={[width, height, depth]} color={glass ? '#aab8b3' : color} roughness={glass ? .18 : .58} metalness={glass ? .18 : .02} radius={style === 'فلت' ? .006 : .012} />
    {glass && <Part position={[0, 0, .027]} size={[width * .84, height * .82, .012]} color="#d5ded8" roughness={.16} metalness={.12} />}
    {style === 'شیکر' || style === 'فریم‌دار' ? <>
      <Part position={[0, height / 2 - .045, .027]} size={[width - .09, .035, .018]} color={color} roughness={.62} />
      <Part position={[0, -height / 2 + .045, .027]} size={[width - .09, .035, .018]} color={color} roughness={.62} />
      <Part position={[-width / 2 + .045, 0, .027]} size={[.035, height - .09, .018]} color={color} roughness={.62} />
      <Part position={[width / 2 - .045, 0, .027]} size={[.035, height - .09, .018]} color={color} roughness={.62} />
    </> : null}
    {style === 'شیاردار' || style === 'فلووتد' ? Array.from({ length: Math.max(5, Math.floor(width / .075)) }).map((_, i) => <Part key={i} position={[-width / 2 + .045 + i * ((width - .09) / Math.max(1, Math.floor(width / .075) - 1)), 0, .03]} size={[.012, height - .08, .012]} color={new THREE.Color(color).multiplyScalar(.88).getStyle()} roughness={.75} />) : null}
    {!handleless && <Handle position={[width * .34, 0, .055]} finish={handleFinish} />}
  </group>;
}

function CabinetUnit({ x, y, z, width, height, depth, color, style, handleFinish, materialRoughness, doors = 2, drawers = false, glass = false, selected = false, onSelect }: {
  x: number; y: number; z: number; width: number; height: number; depth: number; color: string; style: string; handleFinish: string; materialRoughness: number; doors?: number; drawers?: boolean; glass?: boolean; selected?: boolean; onSelect?: () => void;
}) {
  const sideColor = new THREE.Color(color).multiplyScalar(.82).getStyle();
  const doorW = (width - .045 * (doors + 1)) / doors;
  return <group position={[x, y, z]} onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect?.(); }}>
    {/* Carcass: two gables, top, bottom and back */}
    <Part position={[-width / 2 + .018, 0, 0]} size={[.036, height, depth]} color={sideColor} roughness={materialRoughness} />
    <Part position={[width / 2 - .018, 0, 0]} size={[.036, height, depth]} color={sideColor} roughness={materialRoughness} />
    <Part position={[0, height / 2 - .018, 0]} size={[width, .036, depth]} color={sideColor} roughness={materialRoughness} />
    <Part position={[0, -height / 2 + .018, 0]} size={[width, .036, depth]} color={sideColor} roughness={materialRoughness} />
    <Part position={[0, 0, -depth / 2 + .018]} size={[width - .04, height - .04, .036]} color={sideColor} roughness={materialRoughness} />
    {Array.from({ length: Math.max(0, Math.floor(height / .42) - 1) }).map((_, i) => <Part key={`s${i}`} position={[0, -height / 2 + .42 * (i + 1), 0]} size={[width - .07, .025, depth - .04]} color={sideColor} roughness={materialRoughness} />)}
    {drawers ? Array.from({ length: 3 }).map((_, i) => <group key={i}>
      <Door position={[0, height / 2 - (i + .5) * height / 3, depth / 2 + .025]} width={width - .045} height={height / 3 - .018} color={color} style={style} handleFinish={handleFinish} />
      <Part position={[0, height / 2 - (i + .5) * height / 3, depth / 2 + .055]} size={[width * .24, .018, .025]} color={handleFinish} roughness={.25} metalness={.8} />
    </group>) : Array.from({ length: doors }).map((_, i) => <Door key={i} position={[-width / 2 + .0225 + doorW / 2 + i * (doorW + .045), 0, depth / 2 + .025]} width={doorW} height={height - .045} color={color} style={style} handleFinish={handleFinish} glass={glass} />)}
    {selected && <mesh position={[0, 0, depth / 2 + .09]}><boxGeometry args={[width + .04, height + .04, .008]} /><meshBasicMaterial color="#83916e" wireframe /></mesh>}
  </group>;
}

function TallAppliance({ x, color, style, handleFinish, roughness }: { x: number; color: string; style: string; handleFinish: string; roughness: number }) {
  return <group position={[x, 1.18, -1.65]}>
    <CabinetUnit x={0} y={0} z={0} width={.92} height={2.36} depth={.68} color={color} style={style} handleFinish={handleFinish} materialRoughness={roughness} doors={1} />
    <Part position={[0, .22, .365]} size={[.63, .49, .035]} color="#202725" roughness={.22} metalness={.2} radius={.025}/>
    <Part position={[0, -.52, .365]} size={[.63, .49, .035]} color="#252a29" roughness={.22} metalness={.2} radius={.025}/>
    <Part position={[0, .22, .389]} size={[.51, .36, .012]} color="#66716e" roughness={.12} metalness={.25}/>
    <Part position={[0, -.52, .389]} size={[.51, .36, .012]} color="#66716e" roughness={.12} metalness={.25}/>
    <Handle position={[.32, .22, .415]} finish={handleFinish}/>
    <Handle position={[.32, -.52, .415]} finish={handleFinish}/>
  </group>;
}

function KitchenScene({ lower, upper, countertop, layout, doorStyle, handleFinish, roughness, islandWidth, roomWidth, showTall, showGlass, selectedModule, setSelectedModule, technical }: {
  lower: string; upper: string; countertop: string; layout: string; doorStyle: string; handleFinish: string; roughness: number; islandWidth: number; roomWidth: number; showTall: boolean; showGlass: boolean; selectedModule: string; setSelectedModule: (s: string) => void; technical: boolean;
}) {
  const wood = '#c6a77d'; const stoneRough = .25; const baseY = .48; const frontZ = -1.45; const count = Math.max(4, Math.round(roomWidth / .72)); const unitW = roomWidth / count;
  const units = Array.from({ length: count }, (_, i) => ({ x: -roomWidth / 2 + unitW / 2 + i * unitW, id: `base-${i + 1}` }));
  const uppers = Array.from({ length: Math.max(3, count - 1) }, (_, i) => ({ x: -roomWidth / 2 + .48 + i * ((roomWidth - .96) / Math.max(1, count - 2)), id: `upper-${i + 1}` }));
  const selectedColor = technical ? '#e5e5e5' : undefined;
  return <>
    <color attach="background" args={[technical ? '#f5f5f2' : '#e9e5db']} />
    <ambientLight intensity={technical ? 1.1 : .65} />
    <directionalLight position={[4, 8, 5]} intensity={technical ? 1.1 : 2.4} castShadow shadow-mapSize={[2048, 2048]} />
    <directionalLight position={[-5, 4, -2]} intensity={.65} />
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.07, 0]} receiveShadow><planeGeometry args={[12, 9]}/><meshStandardMaterial color={technical ? '#fafafa' : '#d6d0c4'} roughness={.9}/></mesh>
      <mesh position={[0, 1.65, -2.02]} receiveShadow><boxGeometry args={[roomWidth + 1.4, 3.3, .12]}/><meshStandardMaterial color={technical ? '#ffffff' : '#e8e4da'} roughness={.95}/></mesh>
      {/* Continuous base carcass and individual doors */}
      {units.map((u, i) => <group key={u.id}>
        <CabinetUnit x={u.x} y={baseY} z={frontZ} width={unitW - .012} height={.91} depth={.68} color={lower} style={doorStyle} handleFinish={handleFinish} materialRoughness={roughness} doors={1} drawers={i === 1 || i === count - 2} selected={selectedModule === u.id} onSelect={() => setSelectedModule(u.id)} />
      </group>)}
      <Part position={[0, .96, frontZ]} size={[roomWidth + .09, .105, .78]} color={countertop} roughness={stoneRough} radius={.025}/>
      <Part position={[0, .905, frontZ + .02]} size={[roomWidth + .04, .018, .7]} color={new THREE.Color(countertop).multiplyScalar(.82).getStyle()} roughness={.3}/>
      {/* Wall cabinets with intentional varied composition */}
      {uppers.map((u, i) => <CabinetUnit key={u.id} x={u.x} y={2.18 + (i % 3 === 0 ? .08 : 0)} z={-1.77} width={Math.min(.88, (roomWidth - .7) / uppers.length)} height={.88} depth={.43} color={upper} style={doorStyle} handleFinish={handleFinish} materialRoughness={roughness} doors={1} glass={showGlass && i === 0} selected={selectedModule === u.id} onSelect={() => setSelectedModule(u.id)} />)}
      <Part position={[0, 1.69, -1.52]} size={[roomWidth - .2, .055, .12]} color={wood} roughness={.62}/>
      {/* Integrated tall pantry and oven column */}
      {showTall && <>
        <TallAppliance x={-roomWidth / 2 - .58} color={lower} style={doorStyle} handleFinish={handleFinish} roughness={roughness}/>
        <CabinetUnit x={roomWidth / 2 + .48} y={1.18} z={-1.65} width={.82} height={2.36} depth={.68} color={lower} style={doorStyle} handleFinish={handleFinish} materialRoughness={roughness} doors={1} />
      </>}
      {/* Sink and faucet */}
      <Part position={[-1.2, 1.018, frontZ]} size={[.78, .025, .48]} color="#747d7a" roughness={.2} metalness={.65} radius={.05}/>
      <Part position={[-1.2, 1.035, frontZ]} size={[.67, .012, .37]} color="#aeb8b3" roughness={.18} metalness={.6}/>
      <group position={[-1.2, 1.22, frontZ - .2]}><Part position={[0, .08, 0]} size={[.035, .26, .035]} color="#a7aaa5" roughness={.2} metalness={.85}/><Part position={[0, .2, -.09]} size={[.035, .035, .2]} color="#a7aaa5" roughness={.2} metalness={.85}/></group>
      {/* Hob and hood */}
      <Part position={[1.15, 1.025, frontZ]} size={[.72, .025, .5]} color="#252a29" roughness={.2} metalness={.35}/>
      {[[-.2,-.12],[.2,-.12],[-.2,.12],[.2,.12]].map((p, i) => <mesh key={i} position={[1.15 + p[0], 1.045, frontZ + p[1]]}><cylinderGeometry args={[.09,.09,.012,32]}/><meshStandardMaterial color="#555b58" metalness={.65} roughness={.25}/></mesh>)}
      <Part position={[1.15, 2.75, -1.94]} size={[1.15, .16, .45]} color="#d5d3cb" roughness={.4} metalness={.15}/>
      {/* Island as independent carcass modules */}
      {layout === 'جزیره‌دار' && <>
        <CabinetUnit x={0} y={baseY} z={.75} width={islandWidth} height={.91} depth={.9} color={lower} style={doorStyle} handleFinish={handleFinish} materialRoughness={roughness} doors={3} drawers selected={selectedModule === 'island'} onSelect={() => setSelectedModule('island')}/>
        <Part position={[0, .97, .75]} size={[islandWidth + .12, .12, 1.04]} color={countertop} roughness={stoneRough} radius={.03}/>
        <Part position={[0, .48, 1.22]} size={[islandWidth + .12, .9, .06]} color={lower} roughness={roughness}/>
      </>}
      {/* L/U return cabinets */}
      {(layout === 'L شکل' || layout === 'U شکل') && <>
        <CabinetUnit x={roomWidth / 2 + .35} y={baseY} z={-.45} width={.72} height={.91} depth={1.65} color={lower} style={doorStyle} handleFinish={handleFinish} materialRoughness={roughness} doors={2}/>
        <Part position={[roomWidth / 2 + .35, .96, -.45]} size={[.82, .1, 1.75]} color={countertop} roughness={stoneRough}/>
      </>}
      {layout === 'U شکل' && <>
        <CabinetUnit x={-roomWidth / 2 - .35} y={baseY} z={-.45} width={.72} height={.91} depth={1.65} color={lower} style={doorStyle} handleFinish={handleFinish} materialRoughness={roughness} doors={2}/>
        <Part position={[-roomWidth / 2 - .35, .96, -.45]} size={[.82, .1, 1.75]} color={countertop} roughness={stoneRough}/>
      </>}
      {/* Floating shelf and under-cabinet LED */}
      <Part position={[0, 1.7, -1.48]} size={[roomWidth - .4, .018, .025]} color="#f6e5bb" roughness={.28} metalness={.2}/>
      <mesh position={[0, 1.68, -1.42]}><boxGeometry args={[roomWidth - .5, .012, .012]}/><meshBasicMaterial color="#ffe7b0"/></mesh>
      {!technical && <Text position={[0, 3.25, -2.05]} fontSize={.12} color="#85877e" anchorX="center">PUZZLE STUDIO · CUSTOM KITCHEN</Text>}
    </group>
    <ContactShadows position={[0, -.065, 0]} opacity={technical ? .08 : .3} scale={12} blur={2.5} far={4}/>
    {!technical && <Environment preset="apartment"/>}
    <OrbitControls makeDefault minDistance={3.5} maxDistance={13} maxPolarAngle={Math.PI / 2.02} target={[0, 1.2, 0]}/>
  </>;
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}

export default function App() {
  const [lower, setLower] = useState('#a2a98e'); const [upper, setUpper] = useState('#eeeae0'); const [countertop, setCountertop] = useState('#c6a77d');
  const [layout, setLayout] = useState('جزیره‌دار'); const [style, setStyle] = useState('مدرن لوکس'); const [doorStyle, setDoorStyle] = useState('شیکر');
  const [active, setActive] = useState<'lower' | 'upper' | 'top'>('lower'); const [projectName, setProjectName] = useState('آشپزخانه رؤیایی من');
  const [material, setMaterial] = useState(materials[0].name); const [handleFinish, setHandleFinish] = useState('#b7a17b');
  const [roomWidth, setRoomWidth] = useState(5.2); const [islandWidth, setIslandWidth] = useState(2.35);
  const [showTall, setShowTall] = useState(true); const [showGlass, setShowGlass] = useState(true); const [technical, setTechnical] = useState(false);
  const [selectedModule, setSelectedModule] = useState(''); const [activePanel, setActivePanel] = useState('design'); const [saved, setSaved] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const currentMaterial = materials.find(m => m.name === material) || materials[0];
  const selectedColor = useMemo(() => colors.find(c => c.hex === (active === 'lower' ? lower : active === 'upper' ? upper : countertop)), [active, lower, upper, countertop]);
  const applyColor = (hex: string) => { if (active === 'lower') setLower(hex); else if (active === 'upper') setUpper(hex); else setCountertop(hex); setSaved(false); };
  const design = { brand: 'PUZZLE STUDIO', projectName, lower, upper, countertop, layout, style, doorStyle, material, handleFinish, roomWidth, islandWidth, showTall, showGlass, contact: '09371628920', instagram: '@puzzle.studio__', updatedAt: new Date().toISOString() };
  const saveDesign = () => { localStorage.setItem('puzzle-studio-project-v2', JSON.stringify(design)); setSaved(true); };
  const loadDesign = () => { const raw = localStorage.getItem('puzzle-studio-project-v2'); if (!raw) return alert('طرح ذخیره‌شده‌ای در این مرورگر پیدا نشد.'); const d = JSON.parse(raw); setProjectName(d.projectName || projectName); setLower(d.lower); setUpper(d.upper); setCountertop(d.countertop); setLayout(d.layout); setStyle(d.style); setDoorStyle(d.doorStyle || 'فلت'); setMaterial(d.material || materials[0].name); setRoomWidth(d.roomWidth || 5.2); setIslandWidth(d.islandWidth || 2.35); setShowTall(d.showTall ?? true); setShowGlass(d.showGlass ?? true); alert('طرح ذخیره‌شده بارگذاری شد.'); };
  const reset = () => { setLower('#a2a98e'); setUpper('#eeeae0'); setCountertop('#c6a77d'); setLayout('جزیره‌دار'); setStyle('مدرن لوکس'); setDoorStyle('شیکر'); setMaterial(materials[0].name); setRoomWidth(5.2); setIslandWidth(2.35); setShowTall(true); setShowGlass(true); setSelectedModule(''); setSaved(false); };
  const exportTechnical = () => {
    const width = Math.round(roomWidth * 1000); const height = 2400; const unitCount = Math.max(4, Math.round(roomWidth / .72)); const unitW = width / unitCount;
    const doors = Array.from({ length: unitCount }, (_, i) => `<rect x="${i * unitW + 4}" y="${height - 900}" width="${unitW - 8}" height="860" rx="2" fill="none" stroke="#333" stroke-width="3"/><circle cx="${i * unitW + unitW * .78}" cy="${height - 450}" r="10" fill="#9b875f"/>`).join('');
    const upperDoors = Array.from({ length: Math.max(3, unitCount - 1) }, (_, i, a) => { const w = width / a.length; return `<rect x="${i * w + 5}" y="220" width="${w - 10}" height="820" fill="none" stroke="#333" stroke-width="3"/>`; }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width + 300}" height="${height + 500}" viewBox="-150 -150 ${width + 300} ${height + 500}"><rect width="100%" height="100%" fill="white"/><g stroke="#333" fill="none"><rect x="0" y="${height - 940}" width="${width}" height="900" stroke-width="5"/><rect x="0" y="180" width="${width}" height="900" stroke-width="5"/><line x1="0" y1="${height - 40}" x2="${width}" y2="${height - 40}" stroke="#a88c62" stroke-width="12"/></g>${doors}${upperDoors}<g font-family="Arial" fill="#333"><text x="0" y="-55" font-size="52">PUZZLE STUDIO — FRONT ELEVATION</text><text x="0" y="${height + 180}" font-size="42">Project: ${projectName.replace(/[<>&]/g, '')}</text><text x="0" y="${height + 235}" font-size="32">Overall width: ${width} mm | Base height: 900 mm | Wall cabinet height: 900 mm</text><text x="0" y="${height + 285}" font-size="28">Concept drawing — verify all site dimensions before fabrication.</text></g></svg>`;
    downloadFile('puzzle-studio-front-elevation.svg', svg, 'image/svg+xml');
  };
  const exportJSON = () => downloadFile('puzzle-studio-design.json', JSON.stringify(design, null, 2), 'application/json');
  const exportImage = () => { const canvas = canvasRef.current?.querySelector('canvas'); if (!canvas) return alert('نمایشگر سه‌بعدی هنوز آماده نیست.'); const link = document.createElement('a'); link.download = 'puzzle-studio-kitchen.png'; link.href = canvas.toDataURL('image/png'); link.click(); };
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark">P</div><div><strong>PUZZLE STUDIO</strong><small>پازل استودیو · Advanced Kitchen Lab</small></div></div><nav><a className="active">طراحی آشپزخانه</a><a href="#ready">طرح‌های آماده</a><a href="#contact">ارتباط با پازل</a></nav><a className="contact" href="tel:09371628920"><Phone size={16}/> مشاوره: ۰۹۳۷۱۶۲۸۹۲۰</a></header>
    <main><section className="intro"><div><span className="eyebrow"><Sparkles size={14}/> PARAMETRIC KITCHEN DESIGN STUDIO</span><h1>آشپزخانه‌ای با جزئیات<br/><em>در اندازه‌ی سلیقه‌ی تو.</em></h1><p>از انتخاب طرح آماده تا شخصی‌سازی اجزای کابینت؛ طراحی را دقیق‌تر و حرفه‌ای‌تر پیش ببر.</p></div><div className="intro-note"><span>PUZZLE / DESIGN SYSTEM 02</span><b>هر فضا، داستانی برای روایت دارد.</b></div></section>
    <section className="workspace"><aside className="sidebar"><div className="panel-heading"><div><span className="eyebrow">PROJECT WORKSPACE</span><h2>استودیوی طراحی</h2></div><Layers3 size={20}/></div>
      <label className="field-label">نام پروژه</label><input className="project-input" value={projectName} onChange={e => { setProjectName(e.target.value); setSaved(false); }}/>
      <div className="section-block"><div className="section-title"><span>۱. نوع چیدمان</span><ChevronDown size={16}/></div><div className="choice-grid">{layouts.map(x => <button key={x} className={layout === x ? 'choice selected' : 'choice'} onClick={() => { setLayout(x); setSaved(false); }}>{x}{layout === x && <Check size={14}/>}</button>)}</div></div>
      <div className="section-block"><div className="section-title"><span>۲. سبک طراحی</span><ChevronDown size={16}/></div><div className="style-list">{styles.map(x => <button key={x} className={style === x ? 'style-choice selected' : 'style-choice'} onClick={() => setStyle(x)}>{x}<span>{style === x ? 'انتخاب شده' : 'انتخاب'}</span></button>)}</div></div>
      <div className="section-block"><div className="section-title"><span>۳. مدل درب کابینت</span><PanelTop size={16}/></div><div className="choice-grid">{doorStyles.map(x => <button key={x} className={doorStyle === x ? 'choice selected' : 'choice'} onClick={() => setDoorStyle(x)}>{x}{doorStyle === x && <Check size={14}/>}</button>)}</div></div>
      <div className="section-block"><div className="section-title"><span>۴. شخصی‌سازی رنگ</span><ChevronDown size={16}/></div><div className="tabs"><button className={active === 'lower' ? 'tab active' : 'tab'} onClick={() => setActive('lower')}>زمینی</button><button className={active === 'upper' ? 'tab active' : 'tab'} onClick={() => setActive('upper')}>دیواری</button><button className={active === 'top' ? 'tab active' : 'tab'} onClick={() => setActive('top')}>صفحه</button></div><div className="color-grid">{colors.map(c => <button key={c.hex} title={c.name} className={selectedColor?.hex === c.hex ? 'swatch-wrap chosen' : 'swatch-wrap'} onClick={() => applyColor(c.hex)}><span className="swatch" style={{ background: c.hex }}/><small>{c.name}</small></button>)}</div></div>
      <div className="section-block"><div className="section-title"><span>۵. جنس سطح</span><SlidersHorizontal size={16}/></div><select className="project-input" value={material} onChange={e => setMaterial(e.target.value)}>{materials.map(m => <option key={m.name}>{m.name}</option>)}</select><div className="material-row"><span>فینیش دستگیره</span><input aria-label="رنگ دستگیره" type="color" value={handleFinish} onChange={e => setHandleFinish(e.target.value)}/></div></div>
      <div className="section-block"><div className="section-title"><span>۶. ابعاد و جزئیات</span><Ruler size={16}/></div><label className="field-label">عرض دیوار اصلی: {roomWidth.toFixed(1)} متر</label><input className="range-input" type="range" min="3.2" max="7.2" step=".1" value={roomWidth} onChange={e => setRoomWidth(Number(e.target.value))}/>{layout === 'جزیره‌دار' && <><label className="field-label">عرض جزیره: {islandWidth.toFixed(2)} متر</label><input className="range-input" type="range" min="1.4" max="3.2" step=".05" value={islandWidth} onChange={e => setIslandWidth(Number(e.target.value))}/></>}<label className="toggle-row"><input type="checkbox" checked={showTall} onChange={e => setShowTall(e.target.checked)}/> ستون بلند و یونیت فر/مایکروویو</label><label className="toggle-row"><input type="checkbox" checked={showGlass} onChange={e => setShowGlass(e.target.checked)}/> ویترین شیشه‌ای</label></div>
      <div className="sidebar-actions"><button className="primary" onClick={saveDesign}><Save size={16}/> {saved ? 'ذخیره شد' : 'ذخیره طرح'}</button><button className="secondary" onClick={reset}><RotateCcw size={16}/> بازنشانی</button></div><button className="secondary full-button" onClick={loadDesign}>بارگذاری آخرین طرح ذخیره‌شده</button>
    </aside>
    <section className="viewer-area"><div className="viewer-toolbar"><div><span className="live-dot"/><b>{technical ? 'نمای فنی / Elevation' : 'پیش‌نمایش سه‌بعدی'}</b><small>مدل‌سازی اجزای مستقل کابینت</small></div><div className="view-actions"><button title="نمای سه‌بعدی" className={!technical ? 'active-view' : ''} onClick={() => setTechnical(false)}><Box size={17}/></button><button title="نمای فنی" className={technical ? 'active-view' : ''} onClick={() => setTechnical(true)}><Ruler size={17}/></button><button title="ذخیره تصویر" onClick={exportImage}><Camera size={17}/></button><button title="بزرگ‌نمایی" onClick={() => canvasRef.current?.requestFullscreen?.()}><Maximize2 size={17}/></button></div></div>
      <div className="canvas-wrap" ref={canvasRef}><Canvas shadows camera={{ position: [6.8, 4.7, 7.6], fov: 34 }} dpr={[1, 2]} gl={{ preserveDrawingBuffer: true, antialias: true }}><KitchenScene lower={lower} upper={upper} countertop={countertop} layout={layout} doorStyle={doorStyle} handleFinish={handleFinish} roughness={currentMaterial.rough} islandWidth={islandWidth} roomWidth={roomWidth} showTall={showTall} showGlass={showGlass} selectedModule={selectedModule} setSelectedModule={setSelectedModule} technical={technical}/></Canvas><div className="canvas-caption"><span>{technical ? 'TECHNICAL FRONT ELEVATION' : 'LIVE 3D DESIGN PREVIEW'}</span><b>{style} · {layout} · {doorStyle}</b></div><div className="selected-module">{selectedModule ? `واحد انتخاب‌شده: ${selectedModule}` : 'برای انتخاب یک یونیت، روی آن کلیک کن.'}</div></div>
      <div className="viewer-footer"><div><span className="mini-label">LOWER CABINETS</span><b>{colors.find(c => c.hex === lower)?.name}</b></div><div><span className="mini-label">UPPER CABINETS</span><b>{colors.find(c => c.hex === upper)?.name}</b></div><div><span className="mini-label">COUNTERTOP</span><b>{colors.find(c => c.hex === countertop)?.name}</b></div><div className="status"><Check size={14}/> {saved ? 'ذخیره شده' : 'پیش‌نمایش زنده'}</div></div>
      <div className="export-bar"><button onClick={exportTechnical}><FileImage size={15}/> خروجی نمای فنی SVG</button><button onClick={exportJSON}><FileJson size={15}/> خروجی مشخصات طرح JSON</button><button onClick={exportImage}><Download size={15}/> خروجی تصویر PNG</button></div>
    </section></section>
    <section id="ready" className="bottom-cta"><div><span className="eyebrow">LET'S BUILD YOUR IDEA</span><h2>برای تبدیل طرحت به واقعیت آماده‌ای؟</h2><p>برای مشاوره و بررسی پروژه با پازل استودیو در ارتباط باش.</p></div><div className="cta-links"><a href="tel:09371628920"><Phone size={17}/> ۰۹۳۷۱۶۲۸۹۲۰</a><a href="https://instagram.com/puzzle.studio__" target="_blank" rel="noreferrer"><Instagram size={17}/> @puzzle.studio__</a></div></section></main>
    <footer id="contact"><span>© PUZZLE STUDIO</span><span>Every Space Has a Story.</span><span>طراحی: سپیده ثاقب</span></footer>
  </div>;
}
