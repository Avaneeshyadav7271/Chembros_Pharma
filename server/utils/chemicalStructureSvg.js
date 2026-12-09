import fs from 'fs';
import path from 'path';

const wrapSvg = (innerElements, formulaLabel = '', mwLabel = '') => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240" width="360" height="240">
  <rect width="360" height="240" fill="#F5F7F9"/>
  <g stroke="#183153" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${innerElements}
  </g>
  ${
    formulaLabel
      ? `<text x="18" y="222" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="600" fill="#687583">${formulaLabel}${mwLabel ? `  •  ${mwLabel}` : ''}</text>`
      : ''
  }
</svg>`;

const STRUCTURE_SHAPES = {
  'nitrosamine-sitagliptin': `
    <polygon points="75,95 105,78 135,95 135,130 105,147 75,130"/>
    <line x1="82" y1="99" x2="105" y2="86"/>
    <line x1="128" y1="99" x2="128" y2="126"/>
    <line x1="105" y1="139" x2="82" y2="126"/>
    <line x1="75" y1="95" x2="54" y2="83"/>
    <line x1="105" y1="78" x2="105" y2="54"/>
    <line x1="75" y1="130" x2="54" y2="142"/>
    <text x="41" y="86" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#183153" stroke="none">F</text>
    <text x="100" y="49" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#183153" stroke="none">F</text>
    <text x="41" y="150" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#183153" stroke="none">F</text>
    <polyline points="135,95 162,78 188,95 188,128"/>
    <line x1="162" y1="78" x2="162" y2="54"/>
    <line x1="166" y1="78" x2="166" y2="54"/>
    <text x="157" y="48" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">O</text>
    <text x="182" y="142" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">N</text>
    <line x1="195" y1="138" x2="220" y2="126"/>
    <line x1="188" y1="145" x2="188" y2="168"/>
    <text x="174" y="182" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">N=O</text>
    <polygon points="220,104 252,92 276,114 264,145 230,145"/>
    <line x1="252" y1="92" x2="275" y2="75"/>
    <text x="278" y="78" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#183153" stroke="none">CF₃</text>
  `,
  'ndma-standard': `
    <line x1="100" y1="130" x2="146" y2="104"/>
    <line x1="100" y1="78" x2="146" y2="104"/>
    <text x="72" y="80" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#183153" stroke="none">H₃C</text>
    <text x="72" y="138" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#183153" stroke="none">H₃C</text>
    <text x="150" y="109" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#315B85" stroke="none">N</text>
    <line x1="166" y1="104" x2="206" y2="104"/>
    <text x="210" y="109" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#4D8985" stroke="none">N</text>
    <line x1="224" y1="101" x2="255" y2="83"/>
    <line x1="227" y1="107" x2="258" y2="89"/>
    <text x="261" y="88" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#315B85" stroke="none">O</text>
  `,
  'atorvastatin-lactone': `
    <polygon points="62,102 90,85 118,102 118,134 90,151 62,134"/>
    <line x1="69" y1="106" x2="90" y2="93"/>
    <line x1="111" y1="106" x2="111" y2="130"/>
    <line x1="90" y1="143" x2="69" y2="130"/>
    <polyline points="118,102 150,86 182,104 176,138 140,142"/>
    <line x1="150" y1="86" x2="150" y2="62"/>
    <text x="145" y="56" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#183153" stroke="none">F</text>
    <polyline points="182,104 216,90 245,108 274,90"/>
    <polygon points="274,90 302,106 302,138 274,154 246,138 246,106"/>
    <line x1="245" y1="108" x2="245" y2="70"/>
    <line x1="249" y1="108" x2="249" y2="70"/>
    <text x="242" y="64" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">O</text>
    <text x="207" y="138" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">O</text>
  `,
  'losartan-dimer': `
    <polygon points="64,95 94,78 124,95 124,129 94,146 64,129"/>
    <line x1="71" y1="99" x2="94" y2="85"/>
    <line x1="117" y1="99" x2="117" y2="125"/>
    <line x1="94" y1="138" x2="71" y2="125"/>
    <line x1="124" y1="95" x2="156" y2="95"/>
    <polygon points="156,95 186,78 216,95 216,129 186,146 156,129"/>
    <line x1="163" y1="99" x2="186" y2="85"/>
    <line x1="209" y1="99" x2="209" y2="125"/>
    <line x1="186" y1="138" x2="163" y2="125"/>
    <polyline points="216,129 248,144 272,120 264,86 232,82"/>
    <text x="275" y="126" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">N₄H</text>
    <line x1="94" y1="146" x2="94" y2="172"/>
    <text x="89" y="187" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">Cl</text>
  `,
  'metformin-ep-a': `
    <polyline points="92,130 128,104 168,128 208,104 248,128 282,104"/>
    <line x1="128" y1="104" x2="128" y2="70"/>
    <line x1="133" y1="104" x2="133" y2="70"/>
    <line x1="208" y1="104" x2="208" y2="70"/>
    <line x1="213" y1="104" x2="213" y2="70"/>
    <text x="64" y="138" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">H₂N</text>
    <text x="122" y="64" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">NH</text>
    <text x="160" y="144" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">NH</text>
    <text x="202" y="64" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">NH</text>
    <text x="242" y="144" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">N(CH₃)₂</text>
  `,
  'apixaban-metabolite': `
    <polygon points="62,92 92,75 122,92 122,126 92,143 62,126"/>
    <line x1="69" y1="96" x2="92" y2="83"/>
    <line x1="115" y1="96" x2="115" y2="122"/>
    <line x1="92" y1="135" x2="69" y2="122"/>
    <line x1="62" y1="92" x2="36" y2="78"/>
    <text x="15" y="80" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">HO</text>
    <line x1="122" y1="109" x2="152" y2="109"/>
    <polygon points="152,92 184,76 214,96 204,132 162,132"/>
    <line x1="214" y1="96" x2="246" y2="82"/>
    <polygon points="246,82 276,99 276,133 246,150 216,133 216,99"/>
    <text x="282" y="120" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">CONH₂</text>
  `,
  'deuterated-internal': `
    <polygon points="98,92 130,74 162,92 162,128 130,146 98,128"/>
    <line x1="105" y1="96" x2="130" y2="82"/>
    <line x1="155" y1="96" x2="155" y2="124"/>
    <line x1="130" y1="138" x2="105" y2="124"/>
    <polyline points="162,92 196,74 230,94 264,74"/>
    <line x1="196" y1="74" x2="196" y2="48"/>
    <line x1="201" y1="74" x2="201" y2="48"/>
    <text x="191" y="42" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">O</text>
    <text x="266" y="79" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">CD₃</text>
    <line x1="98" y1="92" x2="72" y2="78"/>
    <text x="58" y="80" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">D</text>
    <line x1="98" y1="128" x2="72" y2="142"/>
    <text x="58" y="148" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">D</text>
    <line x1="130" y1="146" x2="130" y2="172"/>
    <text x="125" y="186" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">D</text>
  `,
  'building-block-pyridine': `
    <polygon points="104,92 136,74 168,92 168,128 136,146 104,128"/>
    <line x1="111" y1="96" x2="136" y2="82"/>
    <line x1="161" y1="96" x2="161" y2="124"/>
    <line x1="136" y1="138" x2="111" y2="124"/>
    <line x1="104" y1="110" x2="72" y2="110"/>
    <text x="52" y="114" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#183153" stroke="none">Br</text>
    <line x1="168" y1="92" x2="202" y2="74"/>
    <text x="206" y="78" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#315B85" stroke="none">B(OH)₂</text>
    <line x1="168" y1="128" x2="202" y2="146"/>
    <text x="206" y="152" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#4D8985" stroke="none">CF₃</text>
  `
};

export const generateStructureSvgFile = ({ dirPath, filename, shapeKey, formula, mw }) => {
  fs.mkdirSync(dirPath, { recursive: true });
  const inner = STRUCTURE_SHAPES[shapeKey] || STRUCTURE_SHAPES['building-block-pyridine'];
  const svg = wrapSvg(inner, formula, mw);
  const fullPath = path.join(dirPath, filename);
  fs.writeFileSync(fullPath, svg, 'utf8');
  return fullPath;
};
