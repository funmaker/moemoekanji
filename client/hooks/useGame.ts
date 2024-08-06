import { useCallback, useEffect, useRef } from "react";
import rapier, { Vector, World } from "@dimforge/rapier2d-compat";

interface Point {
  x: number;
  y: number;
}

export default function() {
  const worldRef = useRef<World | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const addObject = useCallback((points: Point[], rect: DOMRect) => {
    const world = worldRef.current;
    if(!world) return;
    
    points = points.map(({ x, y }) => ({ x: x / 100, y: -y / 100 }));
    
    const vertices = new Float32Array(points.length * 2);
    for(const [pos, point] of points.entries()) {
      vertices[pos * 2] = point.x;
      vertices[pos * 2 + 1] = point.y;
    }
    
    const centerX = points.reduce((acc, val) => acc + val.x, 0) / points.length;
    const centerY = points.reduce((acc, val) => acc + val.y, 0) / points.length;
    
    const posX = (rect.x - window.innerWidth / 2) / 512;
    const posY = (window.innerHeight - rect.y) / 512;
    
    const rigidBody = world.createRigidBody(rapier.RigidBodyDesc.dynamic().setTranslation(posX, posY));
    world.createCollider(rapier.ColliderDesc.polyline(vertices), rigidBody);
    rigidBody.setAdditionalMassProperties(points.length, { x: centerX, y: centerY }, 1, true);
    rigidBody.userData = points;
  }, []);
  
  useEffect(() => {
    let animId: number | null = null;
    let exit = false;
    
    (async () => {
      await rapier.init();
      if(exit) return;
      
      const world = worldRef.current = new rapier.World({ x: 0, y: -2.0 });
      world.createCollider(rapier.ColliderDesc.halfspace({ x: 0, y: 1 }));
      
      let lastTop = window.screenTop;
      let lastLeft = window.screenLeft;
      
      function step() {
        animId = requestAnimationFrame(step);
        world.step();
        
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if(!canvas || !ctx) return;
        
        const velX = lastLeft - window.screenLeft;
        const velY = lastTop - window.screenTop;
        lastLeft = window.screenLeft;
        lastTop = window.screenTop;
        
        const width = canvas.width = canvas.clientWidth;
        const height = canvas.height = canvas.clientHeight;
        ctx.clearRect(0, 0, width, height);
        
        ctx.strokeStyle = "white";
        ctx.lineWidth = 0.03;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        
        for(const rb of world.bodies.getAll()) {
          if(velX || velY) {
            const mass = rb.mass();
            rb.applyImpulse({ x: -velX * mass / 200, y: -velY * mass / 200 }, true);
          }
          
          const { x, y } = rb.translation();
          const angle = rb.rotation();
          ctx.resetTransform();
          ctx.translate(width / 2, height);
          ctx.scale(512, -512);
          ctx.translate(x, y);
          ctx.rotate(angle);
          
          const points = rb.userData as Point[] | undefined;
          if(points) {
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for(const point of points.slice(1)) ctx.lineTo(point.x, point.y);
            ctx.stroke();
          }
        }
      }
      step();
    })();
    
    return () => {
      exit = true;
      if(animId !== null) cancelAnimationFrame(animId);
      if(worldRef.current !== null) {
        worldRef.current.free();
        worldRef.current = null;
      }
    };
  }, []);
  
  return { canvasRef, addObject };
}
