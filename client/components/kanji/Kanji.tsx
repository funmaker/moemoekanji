import React, { SVGProps, useCallback, useEffect, useMemo, useRef, useState } from "react";
import kanjivg, { Stroke, StrokeSingle } from "./kanjivg";

export interface KanjiProps extends SVGProps<any> {
  char: string;
  addObject: (points: DOMPoint[], rect: DOMRect) => void;
}

export default function Kanji({ char, addObject, ...rest }: KanjiProps) {
  const [hidden, setHidden] = useState(false);
  const kanji = kanjivg[char];
  const strokes = useMemo(() => kanji && findStrokes(kanji.strokes), [kanji]);
  const refs = useRef<Array<SVGPathElement | null>>([]);
  
  const onClick = useCallback((ev: React.MouseEvent<SVGElement>) => {
    if(hidden) return;
    const svg = ev.currentTarget;
    const rect = svg.getBoundingClientRect();
    
    for(const path of refs.current) {
      if(!path) continue;
      
      const length = path.getTotalLength();
      const steps = Math.min(Math.max(length / 4, 1), 63);
      const points: DOMPoint[] = [];
      
      for(let i = 0; i <= steps; i++) {
        points.push(path.getPointAtLength(length / steps * i));
      }
      
      addObject(points, rect);
    }
    
    setHidden(true);
  }, [addObject, hidden]);
  
  useEffect(() => setHidden(false), [kanji]);
  
  if(!kanji) return "Unknwon Character";
  
  return (
    <svg width="512" height="512" viewBox="0 0 100 100" {...rest} onClick={onClick} style={{ opacity: hidden ? 0 : 1 }}>
      {strokes.map((stroke, id) => (
        <path key={stroke.id}
              d={stroke.path}
              ref={el => refs.current[id] = el}
              style={{
                fill: "none",
                stroke: "white",
                strokeWidth: 3,
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }} />
      ))}
    </svg>
  );
}

function findStrokes(stroke: Stroke): StrokeSingle[] {
  console.log(stroke);
  if("path" in stroke) return [stroke];
  else return stroke.childs.flatMap(child => findStrokes(child));
}
