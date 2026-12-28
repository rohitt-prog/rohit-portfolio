import { FileText, LockKeyhole, MousePointer2, GitFork, Check, Play, Zap } from 'lucide-react'

// Reuse a single wedge of fibers to keep the iris lightweight.
export function Iris() {
  return (
    <svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="iris-sky">
          <stop stopColor="#97fff8"/><stop offset="1" stopColor="#075456"/>
        </radialGradient>
        <radialGradient id="iris-ring">
          <stop offset=".32" stopColor="#051b25"/><stop offset=".44" stopColor="#b2ffd3"/>
          <stop offset=".58" stopColor="#1d9587"/><stop offset=".77" stopColor="#56ddd4"/>
          <stop offset=".96" stopColor="#043d49"/><stop offset="1" stopColor="#021721"/>
        </radialGradient>
        <g id="fibers" fill="none">
          {Array.from({length: 26}, (_, i) => (
            <path key={i} transform={`rotate(${i*.77})`}
              d={`M0 -${43+i%8} q${Math.sin(i)*10} -20 0 -${27+i%12} T0 -${111+i%13}`}
              stroke={['#052d39','#ddffad','#032f38','#99fff3'][i%4]}
              strokeWidth={.4+i%3*.5} opacity={.3+i%5*.12}/>
          ))}
        </g>
      </defs>
      <path fill="url(#iris-sky)" d="M0 0h480v300H0z"/>
      <g transform="translate(240 150)">
        <circle r="130" fill="url(#iris-ring)"/>
        {Array.from({length:18}, (_,i) => <use key={i} href="#fibers" transform={`rotate(${20*i})`}/>)}
        <circle r="47" fill="#03141a"/>
        <circle r="108" stroke="white" strokeOpacity=".6" strokeDasharray="1 5" fill="none"/>
        <circle cx="-32" cy="-33" r="13" fill="white" opacity=".86"/>
        <circle cx="-10" cy="-41" r="5" fill="white"/>
        <path d="M-98-74v-24h24m148 0h24v24m0 148v24H74m-148 0h-24V74" stroke="white" fill="none" strokeWidth="2"/>
      </g>
    </svg>
  )
}

export function Flow() {
  const nodes = [
    { x:55, y:150, Icon:MousePointer2 }, { x:167, y:150, Icon:GitFork },
    { x:296, y:81, Icon:Check }, { x:296, y:219, Icon:Zap }, { x:425, y:150, Icon:Play },
  ]
  return (
    <svg viewBox="0 0 480 300">
      <defs>
        <pattern id="flow-grid" width="15" height="15" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1" fill="#503081" opacity=".32"/>
        </pattern>
        <path id="flow-lines" d="M55 150H167 C234 150 212 81 296 81 S355 150 425 150 M167 150 C234 150 212 219 296 219 S355 150 425 150"/>
      </defs>
      <path fill="url(#flow-grid)" d="M-150-150H630V450H-150z"/>
      <use href="#flow-lines" stroke="#6642d3" strokeWidth="4" fill="none"/>
      <use href="#flow-lines" className="flow-trace" stroke="#fff" strokeDasharray="6 12" strokeWidth="2" fill="none"/>
      {nodes.map(({x,y,Icon},i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${[0,-8,7,-6,0][i]})`}>
          <rect x="-35" y="-29" width="70" height="70" rx="20" fill="#6240be"/>
          <rect x="-35" y="-35" width="70" height="70" rx="20" fill={i===1?'#7045ef':'#fcfaff'} stroke="white"/>
          <Icon x="-16" y="-16" size={32} color={i===1?'white':'#552cc6'} />
        </g>
      ))}
    </svg>
  )
}

export function Folder() {
  return (
    <svg viewBox="0 0 480 300">
      <defs>
        <linearGradient id="folder-front" x2=".3" y2="1">
          <stop stopColor="#ffbd61"/><stop offset="1" stopColor="#fc5013"/>
        </linearGradient>
      </defs>
      <g transform="translate(242 165) rotate(-9)" style={{filter:'drop-shadow(0 18px 12px #9e351455)'}}>
        <path d="M-124 65v-150q0-16 16-16h68l27 24h113q15 0 15 16V65Z" fill="#ce420d"/>
        {[ -6, 6, 17 ].map((angle,i) => (
          <g key={angle} transform={`rotate(${angle}) translate(-70 -${105+i*11})`}>
            <rect width="156" height="185" rx="10" fill="#fffdf6" stroke="#efb687"/>
            <FileText x="14" y="14" color="#ed6522" size={30}/>
            <path d="M55 22h80M55 34h54M15 61h120M15 74h120" stroke="#edd6bd" strokeWidth="5"/>
          </g>
        ))}
        <path d="M-121 70l-11-106q-1-17 17-17h230q18 0 17 17L121 70q-1 18-20 18h-202q-19 0-20-18Z" fill="url(#folder-front)" stroke="#ffda9b"/>
        <LockKeyhole x="-23" y="-7" size={46} strokeWidth={1.7} color="white"/>
      </g>
    </svg>
  )
}
